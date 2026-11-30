"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  // 로그인·가입 후 돌아올 경로. 없으면 지금 보고 있는 주소로 돌아온다.
  next?: string;
  label?: string;
  size?: "lg" | "sm";
};

export function KakaoLoginButton({ next, label = "카카오로 시작하기", size = "lg" }: Props) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 카카오 화면에서 뒤로 가기로 돌아왔을 때(bfcache) 버튼이 잠긴 채 남지 않게 한다.
  useEffect(() => {
    const reset = () => setPending(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function signIn() {
    setPending(true);
    setError(null);
    const target = next ?? `${window.location.pathname}${window.location.search}`;
    const redirectTo = new URL("/auth/callback", window.location.origin);
    redirectTo.searchParams.set("next", target);

    // scopes는 넘기지 않는다. Supabase 카카오 provider가 기본 동의항목을 요청한다(CLAUDE.md).
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "kakao",
      options: { redirectTo: redirectTo.toString() },
    });
    if (error) {
      setPending(false);
      setError("카카오 로그인을 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
  }

  const sizeClass =
    size === "lg" ? "h-12 w-full px-4 text-base" : "min-h-11 px-3 text-sm";

  return (
    <div className={size === "lg" ? "w-full" : undefined}>
      <button
        type="button"
        onClick={signIn}
        disabled={pending}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#FEE500] font-semibold text-black/85 transition-opacity disabled:opacity-60 ${sizeClass}`}
      >
        <KakaoSymbol />
        {pending ? "카카오로 이동 중…" : label}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

function KakaoSymbol() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 3.5c-5.25 0-9.5 3.3-9.5 7.38 0 2.64 1.78 4.95 4.45 6.26l-.9 3.3c-.08.3.26.54.52.37l3.94-2.6c.48.05.98.08 1.49.08 5.25 0 9.5-3.3 9.5-7.4S17.25 3.5 12 3.5z" />
    </svg>
  );
}
