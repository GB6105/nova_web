import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./icon";

// Figma TopBar (37:24). Type=Home(로고 + 검색·메뉴) / Back(뒤로 + 화면 제목 + 선택적 더보기). 높이 56.
const HIT =
  "inline-flex size-(--size-hit) shrink-0 items-center justify-center text-ink " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const BAR = "flex h-14 items-center border-b border-rule bg-paper";

type ButtonRest = Pick<ComponentProps<"button">, "onClick">;

type TopBarProps =
  | ({ type?: "home"; searchHref: string; onMenuClick?: ButtonRest["onClick"] })
  | ({ type: "back"; title: string; backHref: string; onMoreClick?: ButtonRest["onClick"]; more?: boolean });

export function TopBar(props: TopBarProps) {
  if (props.type === "back") {
    const { title, backHref, more = false, onMoreClick } = props;
    return (
      <header className={cx(BAR, "px-(--space-2xs)")}>
        <Link href={backHref} className={HIT}>
          <Icon name="back" label="뒤로" />
        </Link>
        <h1 className="nova-item min-w-0 flex-1 truncate text-ink">{title}</h1>
        {more && (
          <button type="button" className={HIT} onClick={onMoreClick}>
            <Icon name="more" label="더보기" />
          </button>
        )}
      </header>
    );
  }
  const { searchHref, onMenuClick } = props;
  return (
    <header className={cx(BAR, "justify-between pr-(--space-2xs) pl-(--space-md)")}>
      <Link href="/" className="nova-logo inline-flex min-h-(--size-hit) items-center text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
        Nova
      </Link>
      <div className="flex items-start">
        <Link href={searchHref} className={HIT}>
          <Icon name="search" label="검색" />
        </Link>
        <button type="button" className={HIT} onClick={onMenuClick}>
          <Icon name="menu" label="메뉴" />
        </button>
      </div>
    </header>
  );
}
