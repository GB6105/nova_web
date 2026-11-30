import Link from "next/link";
import { cx } from "@/lib/cx";
import { Icon } from "./icon";

// Figma EpisodeRow (39:43). access=Free/Member/Paid/Read.
// Figma 설명: 회차 목록 행. 무료(프롤로그)/회원 무료/유료(2차, 별빛 1개)/읽음. 높이 64.
export type EpisodeAccess = "free" | "member" | "paid" | "read";

type EpisodeRowProps = {
  access: EpisodeAccess;
  title: string;
  date: string;
  href?: string;
  className?: string;
};

export function EpisodeRow({ access, title, date, href, className }: EpisodeRowProps) {
  const isRead = access === "read";
  const cls = cx(
    "flex h-16 items-center gap-(--space-sm) border-b border-rule",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    className,
  );
  const body = (
    <>
      <span className={cx("flex min-w-0 flex-1 flex-col gap-0.5", isRead && "text-ink-2")}>
        <span className={cx("nova-label truncate", !isRead && "text-ink")}>{title}</span>
        <span className={cx("nova-meta truncate", !isRead && "text-ink-2")}>{date}</span>
      </span>
      <span className="flex shrink-0 items-center gap-(--space-2xs)">
        {access === "free" && <span className="nova-meta text-accent">무료</span>}
        {access === "member" && <span className="nova-meta text-ink-2">회원 무료</span>}
        {access === "read" && <span className="nova-meta text-ink-2">읽음</span>}
        {access === "paid" && (
          <>
            <Icon name="lock" size={16} className="text-ink-2" />
            <span className="nova-meta text-ink-2">별빛 1개</span>
          </>
        )}
      </span>
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
