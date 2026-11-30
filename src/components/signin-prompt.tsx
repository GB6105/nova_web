"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { KakaoLoginButton } from "@/components/kakao-login-button";
import { buttonClassName } from "@/components/ui/button";
import { onboardingPath } from "@/lib/paths";

// 댓글 쓰기·좋아요 같은 회원 기능을 쓰려는 비회원·가입 미완료 회원에게 보이는 안내. 돌아올 경로는 next.
// 안내 문구는 안의 로그인 버튼(가입 미완료면 가입 마무리 링크)에 aria-describedby로 연결해, 포커스가 오면 '이름, 역할, 안내 문구'가 한 번에 읽히게 한다(role="alert"는 포커스 이동과 겹쳐 문구가 잘릴 수 있어 쓰지 않는다).
// autoFocus: 좋아요·답글을 눌러 안내가 새로 뜬 경우 그 버튼·링크로 포커스를 옮긴다.
export function SignInPrompt({ kind, next, autoFocus = false }: { kind: "guest" | "incomplete"; next: string; autoFocus?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const textId = useId();
  useEffect(() => {
    const target = ref.current?.querySelector<HTMLElement>("button, a");
    target?.setAttribute("aria-describedby", textId);
    if (autoFocus) target?.focus();
  }, [autoFocus, textId]);
  return (
    <div ref={ref} className="flex w-full flex-col gap-(--space-sm) rounded-lg bg-paper-2 p-(--space-lg)">
      <p id={textId} className="nova-body text-ink">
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
