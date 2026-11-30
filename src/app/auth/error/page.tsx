import { Suspense } from "react";
import Link from "next/link";
import { MobileTopBar } from "@/components/site-chrome";
import { KakaoLoginButton } from "@/components/kakao-login-button";
import { safeNext } from "@/lib/paths";

const REASONS: Record<string, string> = {
  access_denied: "카카오 동의 화면에서 로그인을 취소했습니다.",
  missing_code: "로그인 정보가 전달되지 않았습니다.",
  exchange_failed: "로그인 확인 중 문제가 생겼습니다. 같은 브라우저에서 다시 시도해 주세요.",
  profile_lookup_failed: "회원 정보를 확인하지 못했습니다.",
};

type SearchParams = PageProps<"/auth/error">["searchParams"];

export default function AuthErrorPage({ searchParams }: PageProps<"/auth/error">) {
  return (
    <>
      <MobileTopBar type="back" title="로그인 오류" backHref="/" />
      <main className="page-x mx-auto w-full max-w-screen-sm py-10">
        <h1 className="text-xl font-bold">로그인하지 못했습니다</h1>
        <Suspense fallback={<div className="mt-3 h-40" />}>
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
  const message = key && Object.hasOwn(REASONS, key) ? REASONS[key] : "잠시 후 다시 시도해 주세요.";
  return (
    <>
        <p className="mt-3 text-[15px] leading-6 text-black/70 dark:text-white/70">{message}</p>
        <div className="mt-6 space-y-3">
          <KakaoLoginButton next={safeNext(next)} label="카카오로 다시 시도" />
          <Link href="/" className="flex min-h-11 items-center justify-center text-[15px] underline underline-offset-4">
            처음으로
          </Link>
        </div>
    </>
  );
}
