"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { KakaoLoginButton } from "@/components/kakao-login-button";
import { buttonClassName } from "@/components/ui/button";
import { onboardingPath } from "@/lib/paths";

// 댓글 쓰기·좋아요 같은 회원 기능을 쓰려는 비회원·가입 미완료 회원에게 보이는 안내. 돌아올 경로는 next.
// autoFocus: 좋아요·답글을 눌러 안내가 새로 뜬 경우. 안의 로그인 버튼(가입 미완료면 가입 마무리 링크)으로 포커스를 옮기고 안내 문구를 낭독한다.
export function SignInPrompt({ kind, next, autoFocus = false }: { kind: "guest" | "incomplete"; next: string; autoFocus?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.querySelector<HTMLElement>("button, a")?.focus();
  }, [autoFocus]);
  return (
    <div ref={ref} className="flex w-full flex-col gap-(--space-sm) rounded-lg bg-paper-2 p-(--space-lg)">
      <p role={autoFocus ? "alert" : undefined} className="nova-body text-ink">
        {kind === "guest" ? "로그인하면 댓글을 쓰고 좋아요를 누를 수 있어요." : "가입을 마치면 댓글을 쓰고 좋아요를 누를 수 있어요."}
      </p>
      {kind === "guest" ? (
        <KakaoLoginButton next={next} />
      ) : (
        <Link href={onboardingPath(next)} className={buttonClassName({ className: "w-full" })}>
          가입 마무리하기
        </Link>
      )}
    </div>
  );
}
