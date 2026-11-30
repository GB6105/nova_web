"use client";

import type { Ref } from "react";
import { Button } from "@/components/ui/button";
import { useKakaoSignIn } from "@/lib/use-kakao-sign-in";

type Props = {
  // 로그인·가입 후 돌아올 경로. 없으면 지금 보고 있는 주소로 돌아온다.
  next?: string;
  label?: string;
  // 버튼을 설명하는 요소의 id(aria-describedby)와 버튼 ref(포커스 이동용)
  describedBy?: string;
  buttonRef?: Ref<HTMLButtonElement>;
};

export function KakaoLoginButton({ next, label = "카카오로 시작하기", describedBy, buttonRef }: Props) {
  const { signIn, pending, error } = useKakaoSignIn(next);
  return (
    <div className="w-full">
      <Button
        ref={buttonRef}
        variant="kakao"
        icon="kakao"
        onClick={signIn}
        disabled={pending}
        aria-describedby={describedBy}
        className="w-full"
      >
        {pending ? "카카오로 이동 중…" : label}
      </Button>
      {error && (
        <p role="alert" className="nova-meta mt-(--space-xs) text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

// 데스크톱 헤더의 '로그인'. 같은 카카오 로그인이고 모양만 secondary 버튼이다.
export function HeaderLoginButton({ next }: { next?: string }) {
  const { signIn, pending, error } = useKakaoSignIn(next);
  return (
    <div className="relative">
      <Button variant="secondary" onClick={signIn} disabled={pending}>
        로그인
      </Button>
      {error && (
        <p role="alert" className="nova-meta absolute top-full right-0 z-10 mt-(--space-2xs) whitespace-nowrap text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
