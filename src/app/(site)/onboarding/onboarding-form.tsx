"use client";

import { useEffect, useRef, useState } from "react";
import { TopBar } from "@/components/ui/top-bar";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Checkbox } from "@/components/ui/checkbox";
import { TextField } from "@/components/ui/text-field";
import { ToggleRow } from "@/components/ui/toggle-row";
import { createClient } from "@/lib/supabase/client";
import { PRIVACY_VERSION, TERMS_VERSION } from "@/lib/legal";
import {
  allRequiredChecked,
  canEnterStep,
  canLeaveNicknameStep,
  isNicknameUnavailable,
  NICKNAME_MESSAGE,
  NICKNAME_PATTERN,
  nextStep,
  prevStep,
  encodeSignupDone,
  SIGNUP_DONE_KEY,
  signupErrorMessage,
  toggleAll,
  type Consents,
  type NicknameCheck,
  type NicknameCode,
  type SignupStep,
} from "@/lib/signup";

const CHECK_DELAY_MS = 350;

const TITLE: Record<SignupStep, { title: string; sub?: string }> = {
  terms: { title: "Nova를 쓰려면 동의가 필요해요" },
  nickname: { title: "댓글에 보일 이름을 정해요", sub: "나중에 마이페이지에서 바꿀 수 있어요." },
  mail: { title: "새 회차가 올라오면 메일로 알려 드릴까요?", sub: "선택이에요. 언제든 마이페이지에서 끌 수 있어요." },
};

// 가입 마무리 3단계: 약관 동의(C2) → 닉네임(C3) → 메일 알림(C4). complete_onboarding은 마지막 단계에서 한 번만 부른다.
// 모바일은 상단바 + 본문, 데스크톱(1024 이상)은 회색 배경 위 가운데 카드(폭 480).
export function OnboardingForm({ placeholder, next }: { placeholder: string | null; next: string }) {
  const [step, setStep] = useState<SignupStep>("terms");
  const [consents, setConsents] = useState<Consents>({ age14: false, terms: false, privacy: false });
  const [nickname, setNickname] = useState("");
  // 서버 검사 결과는 어떤 입력값에 대한 결과인지와 함께 보관한다.
  const [remote, setRemote] = useState<{ value: string; result: NicknameCode | "error" } | null>(null);
  const [marketing, setMarketing] = useState(false); // 광고성 메일: 선택, 기본 꺼짐
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nicknameRef = useRef<HTMLInputElement>(null);
  const firstRender = useRef(true);
  // 가입 요청이 겹치지 않도록 막는 플래그(state는 렌더 뒤에 반영되어 빠른 두 번 클릭을 못 막는다).
  const submittingRef = useRef(false);
  // 서버가 닉네임을 거부해 닉네임 단계로 돌아올 때는 제목 대신 입력란에 포커스를 준다.
  const focusNicknameOnReturn = useRef(false);
  // 가입에 성공해 첫 history 항목까지 돌아가는 중이면 돌아간 뒤 갈 주소. popstate에서 replace한다.
  const finishTo = useRef<string | null>(null);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // popstate 핸들러가 최신 입력 상태로 단계 진입을 검사하도록 마지막 값을 ref에 둔다.
  const gate = useRef({ consents: false, nickname: true });

  // 단계마다 history 항목을 쌓고 popstate로 단계를 되돌린다. 브라우저·안드로이드 뒤로가기가 가입 화면을 떠나지 않고
  // 이전 단계로 가며, 첫 단계에서 뒤로가기를 누르면 원래대로 화면을 떠난다(입력 상태는 그때 사라진다).
  useEffect(() => {
    // history 항목마다 signupIndex(가입 항목 순번)를 저장한다. 새로 고침해도 기존 순번을 유지해, 가입을 마칠 때 실제로 쌓인
    // 항목 수만큼만 돌아가게 한다.
    const state = window.history.state ?? {};
    window.history.replaceState({ ...state, signupStep: "terms", signupIndex: state.signupIndex ?? 0 }, "", window.location.href);
    function onPopState(event: PopStateEvent) {
      // 가입 성공 뒤 첫 항목까지 돌아왔다: 그 항목을 next로 바꿔 history가 [이전 화면, next]만 남게 한다.
      if (finishTo.current) {
        const to = finishTo.current;
        finishTo.current = null; // 폴백 타이머가 한 번 더 replace하지 않게 한다
        clearTimeout(finishTimer.current);
        window.location.replace(to);
        return;
      }
      const target = event.state?.signupStep;
      if (target === "terms" || target === "nickname" || target === "mail") {
        // 앞으로가기·새로 고침 뒤의 항목으로 필수 동의·닉네임 확인을 건너뛰지 못하게 약관 단계에 머문다.
        if (!canEnterStep(target, gate.current)) {
          window.history.replaceState({ ...(window.history.state ?? {}), signupStep: "terms" }, "", window.location.href);
          setStep("terms");
          return;
        }
        // 서버가 닉네임을 거부해 돌아오는 경우(focusNicknameOnReturn)에는 방금 정한 오류 문구를 지우지 않는다.
        if (!focusNicknameOnReturn.current) setFormError(null);
        setStep(target);
      }
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // 단계가 바뀌면 포커스를 새 단계의 제목으로 옮긴다(첫 화면 제외).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (step === "nickname" && focusNicknameOnReturn.current) {
      focusNicknameOnReturn.current = false;
      nicknameRef.current?.focus();
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const typed = nickname.trim();
  const formatOk = NICKNAME_PATTERN.test(typed);

  // 입력이 멈춘 뒤에 안내한다(한 글자째·한글 조합 중에 오류가 깜빡이지 않게). 형식은 화면에서 바로 판정하고,
  // 형식이 맞으면 서버 사유 코드(ok/format/banned/taken)로 안내한다.
  const check: NicknameCheck = !typed
    ? { status: "idle" }
    : remote?.value !== typed
      ? { status: "checking" }
      : remote.result === "error"
        ? { status: "error" }
        : { status: "done", code: remote.result };

  useEffect(() => {
    if (!typed) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (!formatOk) {
        setRemote({ value: typed, result: "format" });
        return;
      }
      const { data, error } = await createClient().rpc("nickname_check", { p: typed });
      if (cancelled) return;
      setRemote({ value: typed, result: error || !data ? "error" : (data as NicknameCode) });
    }, CHECK_DELAY_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [typed, formatOk]);

  const nicknameOk = canLeaveNicknameStep(typed, check);
  useEffect(() => {
    gate.current = { consents: allRequiredChecked(consents), nickname: nicknameOk };
  });

  const nicknameError = check.status === "done" && check.code !== "ok" ? NICKNAME_MESSAGE[check.code] : null;
  const prev = prevStep(step);

  // 이전 단계는 history를 따라 돌아간다(popstate가 단계를 바꾼다).
  const goBack = () => window.history.back();

  function goNext() {
    const target = nextStep(step);
    if (target) {
      setFormError(null);
      const index = (window.history.state?.signupIndex ?? 0) + 1;
      window.history.pushState({ ...(window.history.state ?? {}), signupStep: target, signupIndex: index }, "", window.location.href);
      setStep(target);
    }
  }

  async function register(marketingAgreed: boolean) {
    if (submittingRef.current) return;
    // 필수 동의가 빠졌으면 약관 단계로 돌려보낸다(화면에서 막고 있지만 제출 함수에서도 다시 확인한다).
    if (!allRequiredChecked(consents)) {
      setStep("terms");
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    setFormError(null);

    const supabase = createClient();
    const call = (p_nickname: string) =>
      supabase.rpc("complete_onboarding", {
        p_nickname,
        p_age_14: consents.age14,
        p_terms_version: TERMS_VERSION,
        p_privacy_version: PRIVACY_VERSION,
        p_marketing_email: marketingAgreed,
      });

    // 비워 두면 화면에 보인 랜덤 닉네임으로 등록한다. 그 사이 다른 사람이 가져갔으면 서버가 새로 만든다.
    let { error } = await call(typed || placeholder || "");
    if (error && !typed && placeholder && isNicknameUnavailable(error.message)) {
      ({ error } = await call(""));
    }

    if (error && !error.message.includes("already onboarded")) {
      submittingRef.current = false;
      setSubmitting(false);
      if (isNicknameUnavailable(error.message)) {
        // 서버가 닉네임을 거부한 경우: 다시 확인해 실제 사유(형식·금칙어·사용 중)를 보이고 닉네임 단계로 돌려보낸다.
        if (typed) {
          const { data } = await supabase.rpc("nickname_check", { p: typed });
          const reason = data && data !== "ok" ? (data as NicknameCode) : "taken";
          setRemote({ value: typed, result: reason });
          setFormError(null);
        } else {
          setFormError(signupErrorMessage(error.message));
        }
        focusNicknameOnReturn.current = true;
        // 메일 단계에서 왔다면 history도 한 단계 되돌려 이전 단계 항목과 맞춘다.
        if (window.history.state?.signupStep === "mail") goBack();
        else setStep("nickname");
        return;
      }
      setFormError(signupErrorMessage(error.message));
      return;
    }
    // 돌아간 화면에서 가입 완료 안내를 한 번 보이도록 플래그를 남긴다(URL은 그대로).
    try {
      sessionStorage.setItem(SIGNUP_DONE_KEY, encodeSignupDone(next, Date.now()));
    } catch {
      // 저장소를 못 쓰면 안내만 생략된다.
    }
    // 새 세션 상태로 서버 화면을 다시 그리도록 전체 이동한다. 단계마다 쌓은 history 항목이 남으면 뒤로가기가
    // 서버 redirect로 다시 next가 되므로, 첫 가입 항목까지 돌아간 뒤 그 항목을 next로 바꾼다(history: [이전 화면, next]).
    const depth: number = window.history.state?.signupIndex ?? 0;
    if (depth > 0) {
      finishTo.current = next;
      window.history.go(-depth);
      // popstate가 오지 않는 예외 상황에서도 이동은 끝낸다(popstate가 처리했으면 finishTo가 비어 실행하지 않는다).
      finishTimer.current = setTimeout(() => {
        if (finishTo.current) window.location.replace(next);
      }, 1500);
    } else {
      window.location.replace(next);
    }
  }

  const copy = TITLE[step];

  return (
    <div className="lg:flex-1 lg:bg-paper-2">
      <div className="safe-top bg-paper lg:hidden">
        <TopBar
          type="back"
          title="가입"
          titleAs="p"
          backHref="/"
          onBack={prev ? goBack : undefined}
        />
      </div>
      <main className="page-x pt-(--space-lg) pb-(--space-2xl) lg:flex lg:justify-center lg:px-(--space-2xl) lg:py-(--space-3xl)">
        <div className="mx-auto w-full max-w-card lg:rounded-lg lg:border lg:border-rule lg:bg-paper lg:p-(--space-2xl)">
          <div className="flex flex-col gap-(--space-lg)">
            {/* 모바일은 상단바 뒤로 버튼이 있고, 데스크톱(상단바 없음)에서는 카드 안에서 이전 단계로 돌아간다. */}
            {prev && (
              <IconButton icon="back" label="이전 단계" onClick={goBack} className="-mt-(--space-xs) -ml-(--space-xs) hidden self-start lg:inline-flex" />
            )}
            <div className="flex flex-col gap-(--space-xs)">
              <h1 ref={headingRef} tabIndex={-1} className="nova-title text-ink outline-none">
                {copy.title}
              </h1>
              {copy.sub && <p className="nova-body text-ink-2">{copy.sub}</p>}
            </div>

            {step === "terms" && (
              <form
                className="flex flex-col gap-(--space-lg)"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (allRequiredChecked(consents)) goNext();
                }}
              >
                <Checkbox
                  label="모두 동의"
                  mixed={!allRequiredChecked(consents) && (consents.age14 || consents.terms || consents.privacy)}
                  checked={allRequiredChecked(consents)}
                  onChange={() => setConsents(toggleAll(consents))}
                />
                <div className="flex flex-col gap-(--space-2xs)">
                  <Checkbox
                    label="이용약관"
                    required
                    viewHref="/terms"
                    viewNewTab
                    checked={consents.terms}
                    onChange={(e) => setConsents({ ...consents, terms: e.target.checked })}
                  />
                  <Checkbox
                    label="개인정보 수집·이용"
                    required
                    viewHref="/privacy"
                    viewNewTab
                    checked={consents.privacy}
                    onChange={(e) => setConsents({ ...consents, privacy: e.target.checked })}
                  />
                  <Checkbox
                    label="만 14세 이상입니다"
                    required
                    checked={consents.age14}
                    onChange={(e) => setConsents({ ...consents, age14: e.target.checked })}
                  />
                </div>
                <Button type="submit" disabled={!allRequiredChecked(consents)} className="w-full">
                  다음
                </Button>
              </form>
            )}

            {step === "nickname" && (
              <form
                className="flex flex-col gap-(--space-lg)"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (canLeaveNicknameStep(typed, check)) goNext();
                }}
              >
                <TextField
                  label="닉네임"
                  value={nickname}
                  onChange={(e) => {
                    setNickname(e.target.value);
                    setFormError(null);
                  }}
                  ref={nicknameRef}
                  helpLive
                  helpBusy={check.status === "checking"}
                  placeholder={placeholder ?? "닉네임"}
                  maxLength={12}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  error={Boolean(nicknameError || formError)}
                  help={
                    nicknameError ??
                    formError ??
                    (check.status === "done"
                      ? "사용할 수 있는 닉네임이에요."
                      : check.status === "checking"
                        ? "확인 중…"
                        : typed
                          ? "지금은 확인하지 못했어요. 가입할 때 다시 확인해요."
                          : placeholder
                            ? `비워 두면 ${placeholder}(으)로 가입해요. 2~12자, 한글·영문·숫자`
                            : "비워 두면 랜덤 닉네임으로 가입해요. 2~12자, 한글·영문·숫자")
                  }
                />
                <Button type="submit" disabled={!canLeaveNicknameStep(typed, check)} className="w-full">
                  다음
                </Button>
              </form>
            )}

            {step === "mail" && (
              <form
                className="flex flex-col gap-(--space-lg)"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  void register(marketing);
                }}
              >
                {/* 광고성 정보 수신 동의는 선택이고 기본은 꺼짐이다. 동의하지 않아도 가입·열람에 영향이 없다. 메일 주소 입력은 받지 않는다. */}
                <ToggleRow
                  label="광고성 정보 이메일 수신 (선택)"
                  description="새 회차 소식 등을 이메일로 받아요. 동의하지 않아도 모든 회차를 읽을 수 있어요."
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                />
                {formError && (
                  <p role="alert" className="nova-meta text-danger">
                    {formError}
                  </p>
                )}
                <div className="flex flex-col gap-(--space-xs)">
                  <Button type="submit" aria-disabled={submitting || undefined} className="w-full">
                    {submitting ? "가입 중…" : "가입 완료"}
                  </Button>
                  <Button
                    variant="ghost"
                    aria-disabled={submitting || undefined}
                    onClick={() => void register(false)}
                    className="w-full"
                  >
                    알림 없이 가입
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
