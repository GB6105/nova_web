"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// 카카오 로그인 시작 로직. 카카오 로그인 버튼과 헤더의 '로그인' 버튼이 함께 쓴다.
// next: 로그인·가입 후 돌아올 경로. 없으면 지금 보고 있는 주소로 돌아온다.
export function useKakaoSignIn(next?: string) {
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

  return { signIn, pending, error };
}
