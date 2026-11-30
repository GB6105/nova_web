"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { PRIVACY_VERSION, TERMS_VERSION } from "@/lib/legal";

// DB nickname_format_ok와 같은 규칙: 2~12자, 영문·한글 완성형·숫자
const NICKNAME_PATTERN = /^[A-Za-z0-9가-힣]{2,12}$/;
const CHECK_DELAY_MS = 350;

type CheckCode = "ok" | "format" | "banned" | "taken";
type Check =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "done"; code: CheckCode }
  | { status: "error" };

const CHECK_MESSAGE: Record<CheckCode, string> = {
  ok: "사용할 수 있는 닉네임이에요.",
  format: "2~12자의 한글·영문·숫자만 쓸 수 있어요. 공백과 특수문자는 쓸 수 없어요.",
  banned: "사용할 수 없는 단어가 들어 있어요.",
  taken: "이미 사용 중이거나 사용할 수 없는 닉네임이에요.",
};

function onboardingErrorMessage(message: string): string {
  if (message.includes("nickname not available")) return "사용할 수 없는 닉네임이에요. 다른 닉네임을 입력해 주세요.";
  if (message.includes("age 14+")) return "만 14세 이상만 가입할 수 있어요.";
  if (message.includes("terms required")) return "필수 약관에 동의해 주세요.";
  if (message.includes("not signed in")) return "로그인이 풀렸어요. 다시 로그인해 주세요.";
  return "가입을 완료하지 못했어요. 잠시 후 다시 시도해 주세요.";
}

export function OnboardingForm({ placeholder, next }: { placeholder: string | null; next: string }) {
  const [nickname, setNickname] = useState("");
  // 서버 검사 결과는 어떤 입력값에 대한 결과인지와 함께 보관한다.
  const [remote, setRemote] = useState<{ value: string; result: CheckCode | "error" } | null>(null);
  const [age14, setAge14] = useState(false);
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [marketing, setMarketing] = useState(false); // 광고성 메일: 선택, 기본 미체크
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const typed = nickname.trim();
  const formatOk = NICKNAME_PATTERN.test(typed);

  // 입력이 멈춘 뒤에 안내한다. 한 글자째나 한글 조합 중(ㄱ)에 형식 오류가 깜빡이지 않게 하기 위해서다.
  // 형식이 틀리면 화면에서 바로 판정하고, 맞으면 서버 사유 코드(ok/format/banned/taken)로 안내한다.
  const check: Check = !typed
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
      setRemote({ value: typed, result: error || !data ? "error" : (data as CheckCode) });
    }, CHECK_DELAY_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [typed, formatOk]);

  const nicknameReady = !typed || (check.status === "done" && check.code === "ok") || check.status === "error";
  const canSubmit = age14 && terms && privacy && nicknameReady && !submitting;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setFormError(null);

    const supabase = createClient();
    const register = (p_nickname: string) =>
      supabase.rpc("complete_onboarding", {
        p_nickname,
        p_age_14: age14,
        p_terms_version: TERMS_VERSION,
        p_privacy_version: PRIVACY_VERSION,
        p_marketing_email: marketing,
      });

    // 비워 두면 화면에 보인 랜덤 닉네임으로 등록한다. 그 사이 다른 사람이 가져갔으면 서버가 새로 만든다.
    let { error } = await register(typed || placeholder || "");
    if (error && !typed && placeholder && error.message.includes("nickname not available")) {
      ({ error } = await register(""));
    }

    if (error && !error.message.includes("already onboarded")) {
      setSubmitting(false);
      setFormError(onboardingErrorMessage(error.message));
      // 검사 뒤에 다른 사람이 같은 닉네임을 가져간 경우: 닉네임 옆 안내도 '사용 불가'로 맞춘다.
      if (typed && error.message.includes("nickname not available")) setRemote({ value: typed, result: "taken" });
      return;
    }
    // 새 세션 상태로 서버 화면을 다시 그리도록 전체 이동. 뒤로 가기로 이 화면에 돌아오지 않게 replace.
    window.location.replace(next);
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-8" noValidate>
      <div>
        <label htmlFor="nickname" className="block text-base font-semibold">
          닉네임
        </label>
        <input
          id="nickname"
          name="nickname"
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
          placeholder={placeholder ?? "닉네임"}
          maxLength={12}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-describedby="nickname-help nickname-status"
          className="mt-2 h-12 w-full rounded-xl border border-black/15 bg-transparent px-4 text-base outline-none focus:border-black/50 dark:border-white/20 dark:focus:border-white/60"
        />
        <p id="nickname-status" aria-live="polite" className="mt-2 min-h-5 text-sm">
          <NicknameStatus check={check} typed={typed} placeholder={placeholder} />
        </p>
        <p id="nickname-help" className="mt-1 text-sm leading-5 text-black/55 dark:text-white/55">
          2~12자의 한글·영문·숫자, 다른 회원과 겹치지 않게 정해 주세요. 닉네임은 7일에 한 번 바꿀 수 있어요.
        </p>
      </div>

      <fieldset className="space-y-1">
        <legend className="mb-2 text-base font-semibold">약관 동의</legend>
        <Checkbox checked={age14} onChange={setAge14} label="[필수] 만 14세 이상입니다" />
        <Checkbox checked={terms} onChange={setTerms} label="[필수] 이용약관 동의" href="/terms" />
        <Checkbox checked={privacy} onChange={setPrivacy} label="[필수] 개인정보처리방침 동의" href="/privacy" />
        <Checkbox
          checked={marketing}
          onChange={setMarketing}
          label="[선택] 광고성 정보 이메일 수신 동의"
          description="신규 회차 알림 등 광고성 정보를 이메일로 받습니다. 동의하지 않아도 모든 회차를 읽을 수 있고, 언제든 철회할 수 있어요."
        />
      </fieldset>

      <div>
        {formError && (
          <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-400">
            {formError}
          </p>
        )}
        <button
          type="submit"
          disabled={!canSubmit}
          className="h-12 w-full rounded-xl bg-black text-base font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-black"
        >
          {submitting ? "등록 중…" : "등록"}
        </button>
      </div>
    </form>
  );
}

function NicknameStatus({ check, typed, placeholder }: { check: Check; typed: string; placeholder: string | null }) {
  if (!typed) {
    return placeholder ? (
      <span className="text-black/60 dark:text-white/60">
        비워 두면 <strong className="font-semibold">{placeholder}</strong>(으)로 등록돼요.
      </span>
    ) : (
      <span className="text-black/60 dark:text-white/60">비워 두면 랜덤 닉네임으로 등록돼요.</span>
    );
  }
  if (check.status === "checking") return <span className="text-black/50 dark:text-white/50">확인 중…</span>;
  if (check.status === "error") {
    return <span className="text-black/60 dark:text-white/60">지금은 확인하지 못했어요. 등록할 때 다시 확인합니다.</span>;
  }
  if (check.status === "done") {
    return (
      <span className={check.code === "ok" ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}>
        {CHECK_MESSAGE[check.code]}
      </span>
    );
  }
  return null;
}

function Checkbox(props: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  href?: string;
  description?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <label className="flex min-h-11 flex-1 cursor-pointer items-start gap-3 py-2.5">
        <input
          type="checkbox"
          checked={props.checked}
          onChange={(event) => props.onChange(event.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-black dark:accent-white"
        />
        <span className="text-[15px] leading-6">
          {props.label}
          {props.description && (
            <span className="mt-0.5 block text-sm leading-5 text-black/55 dark:text-white/55">{props.description}</span>
          )}
        </span>
      </label>
      {props.href && (
        <Link
          href={props.href}
          target="_blank"
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center text-sm text-black/60 underline underline-offset-4 dark:text-white/60"
        >
          보기
        </Link>
      )}
    </div>
  );
}
