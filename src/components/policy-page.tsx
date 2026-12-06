import type { ReactNode } from "react";
import { PolicyTopBar } from "@/components/policy-top-bar";
import { Notice } from "@/components/ui/notice";

// Figma G1/G2와 W-G1. 문서 내용·버전은 기존 확정 범위를 유지한다.
export function PolicyPage({ title, version, noticeKind, children }: { title: string; version: string; noticeKind: string; children: ReactNode }) {
  return <>
    <PolicyTopBar title={title} />
    <main className="page-x">
      <article className="mx-auto flex w-full max-w-read flex-col gap-(--space-lg) pt-(--space-lg) pb-(--space-2xl) lg:gap-(--space-xl) lg:pt-(--space-2xl) lg:pb-(--space-3xl)">
        <h1 className="nova-title text-ink lg:nova-display">{title}</h1>
        <p className="nova-meta text-ink-2">버전 {version}</p>
        <Notice>{noticeKind} 전문은 확정되는 대로 이 페이지에 게시합니다.</Notice>
        {children}
      </article>
    </main>
  </>;
}

export function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return <section className="flex flex-col gap-(--space-xs)">
    <h2 className="nova-item text-ink">{title}</h2>
    <div className="nova-body text-ink-2">{children}</div>
  </section>;
}
