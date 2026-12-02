import Link from "next/link";
import { KakaoLoginButton } from "@/components/kakao-login-button";
import { buttonClassName } from "@/components/ui/button";
import { onboardingPath } from "@/lib/paths";

// 마이페이지는 회원 전용이다. 비회원은 로그인 안내, 가입 미완료 회원은 가입 마무리로 안내한다. next는 돌아올 경로.
export function MypageGate({ kind, next }: { kind: "guest" | "incomplete"; next: string }) {
  return (
    <div className="flex w-full flex-col gap-(--space-sm) rounded-lg bg-paper-2 p-(--space-lg)">
      <p className="nova-body text-ink">
        {kind === "guest" ? "로그인하면 내 정보를 볼 수 있어요." : "가입을 마치면 내 정보를 볼 수 있어요."}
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
