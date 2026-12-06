import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { MypageGate } from "@/components/mypage-gate";
import { MobileTopBar } from "@/components/site-chrome";
import { buttonClassName } from "@/components/ui/button";
import { ListRow } from "@/components/ui/list-row";
import { Skeleton } from "@/components/ui/skeleton";
import { formatYearMonth } from "@/lib/format";
import { marketingStateLabel } from "@/lib/mypage";
import { loadMypageViewer } from "@/lib/mypage-data";

export const metadata: Metadata = { title: "마이페이지" };

export default function MypagePage() {
  return (
    <>
      <MobileTopBar type="back" title="마이페이지" titleAs="p" backHref="/" />
      <main className="page-x">
        <div className="mx-auto w-full max-w-page pt-(--space-lg) pb-(--space-2xl) lg:pt-(--space-2xl) lg:pb-(--space-3xl)">
          <div className="lg:mb-(--space-xl)">
            <h1 className="nova-display sr-only text-ink lg:not-sr-only">마이페이지</h1>
          </div>
          <Suspense fallback={<Skeleton className="h-[calc(var(--size-control)*4)] rounded-lg" />}>
            <Mypage />
          </Suspense>
        </div>
      </main>
    </>
  );
}

const SECTION_LABEL = "nova-item hidden text-ink lg:block";

async function Mypage() {
  const me = await loadMypageViewer();
  if (me.kind !== "member") return <MypageGate kind={me.kind} next="/mypage" />;

  return (
    <div className="flex flex-col gap-(--space-lg) lg:flex-row lg:gap-(--space-2xl)">
      {/* 프로필: 서비스 닉네임과 가입 시기만 보인다(카카오 이름·이메일·사진은 쓰지 않는다) */}
      <section
        aria-label="프로필"
        className="flex flex-col gap-(--space-2xs) lg:gap-(--space-lg) lg:h-fit lg:w-80 lg:shrink-0 lg:rounded-lg lg:border lg:border-rule lg:bg-paper lg:p-(--space-xl)"
      >
        <p className="nova-title truncate text-ink">{me.nickname}</p>
        <p className="nova-meta text-ink-2">카카오로 가입, {formatYearMonth(me.joinedAt)}</p>
      </section>

      <div className="flex min-w-0 flex-1 flex-col gap-(--space-lg) lg:gap-(--space-xl)">
        <section aria-labelledby="mypage-account" className="flex flex-col gap-(--space-2xs)">
          <h2 id="mypage-account" className={SECTION_LABEL}>
            계정
          </h2>
          <ListRow label="닉네임" value={me.nickname} href="/mypage/nickname" />
          <ListRow label="메일 알림" value={marketingStateLabel(me.marketing)} href="/mypage/mail" />
        </section>

        <section aria-labelledby="mypage-policy" className="flex flex-col gap-(--space-2xs)">
          <h2 id="mypage-policy" className={SECTION_LABEL}>
            약관
          </h2>
          <ListRow label="이용약관" href="/terms?from=mypage" />
          <ListRow label="개인정보처리방침" href="/privacy?from=mypage" />
          {/* 로그아웃은 기존 /auth/signout 라우트를 그대로 쓴다 */}
          <form action="/auth/signout" method="post" className="lg:hidden">
            <button
              type="submit"
              className="nova-body flex h-14 w-full items-center border-b border-rule text-left text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              로그아웃
            </button>
          </form>
        </section>

        <form action="/auth/signout" method="post" className="hidden lg:block">
          <button
            type="submit"
            className="nova-body flex h-14 w-full items-center border-b border-rule text-left text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            로그아웃
          </button>
        </form>

        <Link href="/mypage/withdraw" className={buttonClassName({ variant: "ghost", className: "w-full lg:w-fit lg:self-start" })}>
          회원 탈퇴
        </Link>
      </div>
    </div>
  );
}
