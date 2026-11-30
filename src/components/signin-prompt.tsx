"use client";

import Link from "next/link";
import { KakaoLoginButton } from "@/components/kakao-login-button";
import { buttonClassName } from "@/components/ui/button";
import { onboardingPath } from "@/lib/paths";

// 댓글 쓰기·좋아요 같은 회원 기능을 쓰려는 비회원·가입 미완료 회원에게 보이는 안내. 돌아올 경로는 next.
export function SignInPrompt({ kind, next }: { kind: "guest" | "incomplete"; next: string }) {
  return (
    <div className="flex w-full flex-col gap-(--space-sm) rounded-lg bg-paper-2 p-(--space-lg)">
      <p className="nova-body text-ink">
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
