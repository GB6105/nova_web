import type { ReactNode } from "react";
import { MobileTopBar } from "@/components/site-chrome";

// 마이페이지 하위 화면의 공통 틀: 모바일은 상단바(뒤로+제목), 데스크톱은 본문 열(680) 위에 제목.
export function MypageShell({ title, backHref, children }: { title: string; backHref: string; children: ReactNode }) {
  return (
    <>
      <MobileTopBar type="back" title={title} titleAs="p" backHref={backHref} />
      <main className="page-x">
        <div className="mx-auto flex w-full max-w-read flex-col gap-(--space-lg) pt-(--space-lg) pb-(--space-2xl) lg:gap-(--space-xl) lg:pt-(--space-2xl) lg:pb-(--space-3xl)">
          <h1 className="nova-title sr-only text-ink lg:not-sr-only">{title}</h1>
          {children}
        </div>
      </main>
    </>
  );
}
