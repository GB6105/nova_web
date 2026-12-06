"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { TopBar } from "@/components/ui/top-bar";
import { policyBackHref } from "@/lib/paths";

// 약관·처리방침의 뒤로 가기. 마이페이지에서 들어오면(?from=mypage) 마이페이지로 돌아간다.
// 이동 대상은 허용 목록(policyBackHref)으로만 고른다.

function BarFromQuery({ title }: { title: string }) {
  const from = useSearchParams().get("from");
  return <Bar title={title} backHref={policyBackHref(from)} />;
}

function Bar({ title, backHref }: { title: string; backHref: string }) {
  return (
    <div className="safe-top bg-paper lg:hidden">
      <TopBar type="back" title={title} titleAs="p" backHref={backHref} />
    </div>
  );
}

// 쿼리를 읽는 동안(프리렌더 쉘)에는 기본 '/'로 가는 상단바를 보인다.
export function PolicyTopBar({ title }: { title: string }) {
  return (
    <Suspense fallback={<Bar title={title} backHref="/" />}>
      <BarFromQuery title={title} />
    </Suspense>
  );
}
