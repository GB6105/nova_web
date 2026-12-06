"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TopBar } from "@/components/ui/top-bar";
import { cx } from "@/lib/cx";

// 오류 경계 공통 화면(Figma F2). (site)·(reader) 그룹의 error.tsx와 global-error가 함께 쓴다.
// 오류 내용은 보이지 않고 서버 로그와 맞출 수 있는 digest만 콘솔에 남는다(프로덕션에서는 메시지가 가려진다).
// 상단바는 로고(홈 링크)만 둔다: 오류 원인이 로그인·세션일 수 있어 사용자 정보를 읽는 메뉴는 넣지 않는다.
// (site)에서는 1024 이상에서 헤더가 따로 있어 모바일에서만 보이고, 헤더가 없는 화면(standalone)에서는 항상 보인다.
export function ErrorView({ error, retry, standalone = false }: { error: unknown; retry: () => void; standalone?: boolean }) {
  useEffect(() => {
    const digest = typeof error === "object" && error !== null && "digest" in error ? String(error.digest) : "none";
    console.error("error boundary digest:", digest);
  }, [error]);

  return (
    <>
      <div className={cx("safe-top bg-paper", !standalone && "lg:hidden")}>
        <TopBar />
      </div>
      <main className="page-x mx-auto flex w-full max-w-read flex-1 flex-col pt-(--space-lg) lg:justify-center lg:pt-0">
        <EmptyState
          titleAs="h1"
          title="불러오지 못했어요"
          description="연결이 잠시 끊겼어요. 잠시 뒤 다시 시도해 주세요."
          action={
            <Button variant="secondary" onClick={() => retry()}>
              다시 시도
            </Button>
          }
        />
      </main>
    </>
  );
}
