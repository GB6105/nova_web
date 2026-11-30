import assert from "node:assert/strict";
import { test } from "node:test";
import { encodeFlash, FLASH_TTL_MS, readFlash } from "../src/lib/flash.ts";
import {
  formatLongDate,
  interpretWithdrawResponse,
  marketingErrorMessage,
  marketingStateLabel,
  nicknameChangeErrorMessage,
  nicknameCooldown,
} from "../src/lib/mypage.ts";

const now = new Date("2026-12-01T00:00:00Z");

test("닉네임 변경 쿨다운: 7일", () => {
  assert.deepEqual(nicknameCooldown(null, now), { canChange: true, nextAt: null });
  const r = nicknameCooldown("2026-11-28T00:00:00Z", now);
  assert.equal(r.canChange, false);
  assert.equal(r.nextAt.toISOString(), "2026-12-05T00:00:00.000Z");
  assert.equal(nicknameCooldown("2026-11-24T00:00:00Z", now).canChange, true); // 정확히 7일 지남
  assert.equal(nicknameCooldown("2026-11-24T00:00:01Z", now).canChange, false);
  assert.equal(nicknameCooldown("garbage", now).canChange, true);
});

test("날짜·상태 표시", () => {
  assert.equal(formatLongDate(new Date("2026-12-04T16:00:00Z")), "2026년 12월 5일"); // KST
  assert.equal(marketingStateLabel(true), "켜짐");
  assert.equal(marketingStateLabel(false), "꺼짐");
});

test("닉네임·수신 동의 오류 문구", () => {
  assert.match(nicknameChangeErrorMessage("nickname can be changed once a week"), /일주일/);
  assert.match(nicknameChangeErrorMessage("nickname not available"), /다른 닉네임/);
  assert.match(nicknameChangeErrorMessage("not a member"), /회원/);
  assert.match(nicknameChangeErrorMessage("x"), /다시 시도/);
  assert.match(marketingErrorMessage("not signed in"), /로그인/);
  assert.match(marketingErrorMessage("x"), /저장하지 못했어요/);
});

test("탈퇴 응답 해석", () => {
  assert.deepEqual(interpretWithdrawResponse(200, null), { kind: "done" });
  assert.deepEqual(interpretWithdrawResponse(410, "already_withdrawn"), { kind: "already" });
  assert.match(interpretWithdrawResponse(401, "unauthorized").message, /로그인/);
  assert.match(interpretWithdrawResponse(403, "mfa_required").message, /MFA/);
  assert.match(interpretWithdrawResponse(409, "last_admin").message, /마지막 관리자/);
  assert.match(interpretWithdrawResponse(500, "auth_unavailable").message, /잠시 후/);
  assert.match(interpretWithdrawResponse(403, "other").message, /잠시 후/);
  assert.equal(interpretWithdrawResponse(502, null).kind, "error");
});

test("안내 플래그: 경로·시각이 맞을 때만", () => {
  const t = 1_000_000;
  const raw = encodeFlash("닉네임을 바꿨어요.", "/mypage", t);
  assert.equal(readFlash(raw, "/mypage", t + 1000), "닉네임을 바꿨어요.");
  assert.equal(readFlash(raw, "/", t + 1000), null);
  assert.equal(readFlash(raw, "/mypage", t + FLASH_TTL_MS + 1), null);
  assert.equal(readFlash(raw, "/mypage", t - 1), null);
  assert.equal(readFlash(null, "/mypage", t), null);
  assert.equal(readFlash("1", "/mypage", t), null);
});
