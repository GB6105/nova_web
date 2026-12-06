import { Suspense } from "react";
import Link from "next/link";
import { MobileTopBar } from "@/components/site-chrome";
import { KakaoLoginButton } from "@/components/kakao-login-button";
import { buttonClassName } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { safeNext } from "@/lib/paths";

const REASONS: Record<string, string> = {
  access_denied: "카카오 동의 화면에서 로그인을 취소했어요.",
  missing_code: "로그인 정보가 전달되지 않았어요.",
  exchange_failed: "로그인 확인 중 문제가 생겼어요. 같은 브라우저에서 다시 시도해 주세요.",
  profile_lookup_failed: "회원 정보를 확인하지 못했어요.",
};

type SearchParams = PageProps<"/auth/error">["searchParams"];

export default function AuthErrorPage({ searchParams }: PageProps<"/auth/error">) {
  return (
    <>
      <MobileTopBar type="back" title="로그인 오류" titleAs="p" backHref="/" />
      <main className="page-x mx-auto flex w-full max-w-read flex-1 flex-col pt-(--space-lg) lg:justify-center lg:pt-0">
        <Suspense fallback={null}>
          <ErrorDetail searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

async function ErrorDetail({ searchParams }: { searchParams: SearchParams }) {
  const { reason, next } = await searchParams;
  const key = Array.isArray(reason) ? reason[0] : reason;
  // reason은 주소창에서 바꿀 수 있으므로 정해 둔 키만 쓴다('constructor' 같은 프로토타입 키 차단).
  const message = key && Object.hasOwn(REASONS, key) ? REASONS[key] : "잠시 뒤 다시 시도해 주세요.";
  return (
    <EmptyState
      titleAs="h1"
      title="로그인하지 못했어요"
      description={message}
      action={
        <div className="flex w-full flex-col items-center gap-(--space-xs)">
          <KakaoLoginButton next={safeNext(next)} label="카카오로 다시 시도" />
          <Link href="/" className={buttonClassName({ variant: "ghost" })}>
            처음으로
          </Link>
        </div>
      }
    />
  );
}
