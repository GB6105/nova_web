import assert from "node:assert/strict";
import { test } from "node:test";
import {
  allRequiredChecked,
  canEnterStep,
  encodeSignupDone,
  canLeaveNicknameStep,
  isNicknameUnavailable,
  nextStep,
  NICKNAME_PATTERN,
  prevStep,
  shouldShowSignupDone,
  SIGNUP_DONE_TTL_MS,
  signupErrorMessage,
  stepDepth,
  toggleAll,
} from "../src/lib/signup.ts";

test("단계 전환: terms → nickname → mail, 처음과 끝은 null", () => {
  assert.equal(nextStep("terms"), "nickname");
  assert.equal(nextStep("nickname"), "mail");
  assert.equal(nextStep("mail"), null);
  assert.equal(prevStep("mail"), "nickname");
  assert.equal(prevStep("nickname"), "terms");
  assert.equal(prevStep("terms"), null);
});

test("필수 동의: 세 항목이 모두 체크돼야 한다", () => {
  assert.equal(allRequiredChecked({ age14: true, terms: true, privacy: true }), true);
  assert.equal(allRequiredChecked({ age14: true, terms: true, privacy: false }), false);
  assert.equal(allRequiredChecked({ age14: false, terms: false, privacy: false }), false);
});

test("모두 동의: 일부만 체크됐으면 모두 체크, 모두 체크됐으면 모두 해제", () => {
  assert.deepEqual(toggleAll({ age14: true, terms: false, privacy: false }), { age14: true, terms: true, privacy: true });
  assert.deepEqual(toggleAll({ age14: true, terms: true, privacy: true }), { age14: false, terms: false, privacy: false });
  assert.deepEqual(toggleAll({ age14: false, terms: false, privacy: false }), { age14: true, terms: true, privacy: true });
});

test("닉네임 형식: 2~12자 한글·영문·숫자", () => {
  for (const ok of ["고래", "느긋한고래42", "ab", "A1b2C3d4E5f6"]) assert.match(ok, NICKNAME_PATTERN, ok);
  for (const bad of ["a", "ㄱㄴ", "고 래", "고래!", "가나다라마바사아자차카타파", ""]) assert.doesNotMatch(bad, NICKNAME_PATTERN, bad);
});

test("닉네임 단계 진행 조건", () => {
  assert.equal(canLeaveNicknameStep("", { status: "idle" }), true); // 비우면 랜덤
  assert.equal(canLeaveNicknameStep("고래", { status: "checking" }), false);
  assert.equal(canLeaveNicknameStep("고래", { status: "done", code: "ok" }), true);
  for (const code of ["format", "banned", "taken"]) {
    assert.equal(canLeaveNicknameStep("고래", { status: "done", code }), false, code);
  }
  assert.equal(canLeaveNicknameStep("고래", { status: "error" }), true); // 확인 실패 → 등록 때 서버가 다시 확인
});

test("가입 오류 문구", () => {
  assert.equal(isNicknameUnavailable("nickname not available"), true);
  assert.equal(isNicknameUnavailable("age 14+ required"), false);
  assert.match(signupErrorMessage("nickname not available"), /닉네임/);
  assert.match(signupErrorMessage("age 14+ required"), /14세/);
  assert.match(signupErrorMessage("boom"), /가입을 완료하지 못했어요/);
});

test("가입 완료 플래그: 경로가 맞고 몇 분 안일 때만 보인다", () => {
  const now = 1_000_000;
  const raw = encodeSignupDone("/works/a/episodes/0?x=1#end", now);
  assert.equal(shouldShowSignupDone(raw, "/works/a/episodes/0", now + 1000), true);
  assert.equal(shouldShowSignupDone(raw, "/works", now + 1000), false); // 다른 경로
  assert.equal(shouldShowSignupDone(raw, "/works/a/episodes/0", now + SIGNUP_DONE_TTL_MS + 1), false); // 오래됨
  assert.equal(shouldShowSignupDone(raw, "/works/a/episodes/0", now - 1), false); // 시계가 거꾸로
  assert.equal(shouldShowSignupDone(null, "/", now), false);
  assert.equal(shouldShowSignupDone("1", "/", now), false); // 옛 형식·깨진 값
  assert.equal(shouldShowSignupDone('{"path":1,"at":"x"}', "/", now), false);
  assert.equal(shouldShowSignupDone(encodeSignupDone("//evil.com/x", now), "/x", now), false);
});

test("단계 깊이와 진입 조건", () => {
  assert.deepEqual(["terms", "nickname", "mail"].map(stepDepth), [0, 1, 2]);
  const none = { consents: false, nickname: false };
  assert.equal(canEnterStep("terms", none), true);
  assert.equal(canEnterStep("nickname", none), false);
  assert.equal(canEnterStep("nickname", { consents: true, nickname: false }), true);
  assert.equal(canEnterStep("mail", { consents: true, nickname: false }), false);
  assert.equal(canEnterStep("mail", { consents: false, nickname: true }), false);
  assert.equal(canEnterStep("mail", { consents: true, nickname: true }), true);
});
