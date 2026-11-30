"use client";

import Link from "next/link";
import { useEffect } from "react";
import { buttonClassName } from "@/components/ui/button";

// 오류 경계 공통 화면. (site)·(reader) 그룹의 error.tsx가 함께 쓴다.
// 열람 화면에는 상단바·헤더가 없어도 사이트로 돌아갈 수 있게 '처음으로' 링크를 둔다.
export function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="page-x mx-auto w-full max-w-screen-sm py-16 text-center">
      <h1 className="nova-title text-ink">화면을 불러오지 못했어요</h1>
      <p className="nova-body mt-(--space-xs) text-ink-2">잠시 후 다시 시도해 주세요.</p>
      <div className="mt-(--space-xl) flex flex-col items-center gap-(--space-xs)">
        <button type="button" onClick={() => retry()} className={buttonClassName()}>
          다시 시도
        </button>
        <Link href="/" className={buttonClassName({ variant: "ghost" })}>
          처음으로
        </Link>
      </div>
    </main>
  );
}
