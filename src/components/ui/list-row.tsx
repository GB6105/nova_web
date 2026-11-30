import Link from "next/link";
import { cx } from "@/lib/cx";
import { Icon } from "./icon";

// Figma ListRow (37:37). 마이페이지·설정 메뉴 행. 높이 56, 아래 구분선.
// href가 있으면 링크 행, 없으면 값만 보여 주는 정보 행. chevron은 이동 가능한 행에만 쓴다.
type ListRowProps = {
  label: string;
  value?: string;
  chevron?: boolean;
  href?: string;
};

export function ListRow({ label, value, href, chevron = Boolean(href) }: ListRowProps) {
  const cls = cx(
    "flex h-14 items-center gap-(--space-xs) border-b border-rule",
    href && "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
  );
  const inner = (
    <>
      <span className="nova-body min-w-0 flex-1 text-ink">{label}</span>
      {value && <span className="nova-meta shrink-0 whitespace-nowrap text-ink-2">{value}</span>}
      {chevron && <Icon name="chevron-right" className="text-ink-2" />}
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
