import type { ReactNode } from "react";

// 카탈로그 섹션·항목 틀. 항목마다 Figma 노드 ID를 적어 비교할 대상을 바로 찾게 한다.
export function CatalogSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-(--space-xl)">
      <h2 className="nova-section border-b border-rule pb-(--space-xs)">{title}</h2>
      {children}
    </section>
  );
}

export function CatalogItem({ name, node, children }: { name: string; node: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-(--space-sm)">
      <p className="nova-label text-ink-2">
        {name} <span className="nova-meta">Figma {node}</span>
      </p>
      <div className="flex flex-wrap items-start gap-(--space-md)">{children}</div>
    </div>
  );
}
