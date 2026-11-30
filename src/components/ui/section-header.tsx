import Link from "next/link";

// Figma SectionHeader (36:121). 섹션 제목 + 오른쪽 링크. 링크는 히트 영역 44로 구현한다.
// link를 주지 않으면 링크를 숨긴다(Figma의 link 표시 속성).
export function SectionHeader({ title, link, titleId, titleFocusable = false }: { title: string; link?: { label: string; href: string }; titleId?: string; titleFocusable?: boolean }) {
  return (
    <div className="flex h-(--size-hit) items-center justify-between gap-(--space-md)">
      <h2 id={titleId} tabIndex={titleFocusable ? -1 : undefined} className={titleFocusable ? "nova-section text-ink outline-none" : "nova-section text-ink"}>
        {title}
      </h2>
      {link && (
        <Link
          href={link.href}
          className="inline-flex min-h-(--size-hit) shrink-0 items-center nova-label whitespace-nowrap text-ink-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {link.label}
        </Link>
      )}
    </div>
  );
}
