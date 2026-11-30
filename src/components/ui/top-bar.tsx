import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { IconLink } from "./icon-button";

// Figma TopBar (37:24). Type=Home(로고 + 검색·메뉴) / Back(뒤로 + 화면 제목 + 선택적 더보기). 높이 56.
// 메뉴·더보기 버튼은 슬롯(menu·action)으로 받는다. 서버 컴포넌트 화면에서도 클라이언트 버튼을 끼울 수 있다
// (예: <IconButton icon="menu" label="메뉴" onClick=… />). 슬롯이 없으면 그 자리를 그리지 않는다.
// 좌우는 노치(가로 모드) safe-area만큼 더 띄운다. 화면 위에 고정할 때는 감싸는 쪽이 safe-top을 준다.
const BAR = "flex h-14 items-center border-b border-rule bg-paper";

type TopBarProps =
  | { type?: "home"; searchHref: string; menu?: ReactNode }
  | { type: "back"; title: string; backHref: string; action?: ReactNode };

export function TopBar(props: TopBarProps) {
  if (props.type === "back") {
    const { title, backHref, action } = props;
    return (
      <header className={cx(BAR, "safe-x-2xs")}>
        <IconLink href={backHref} icon="back" label="뒤로" />
        <h1 className="nova-item min-w-0 flex-1 truncate text-ink">{title}</h1>
        {action}
      </header>
    );
  }
  const { searchHref, menu } = props;
  return (
    <header className={cx(BAR, "safe-l-md safe-r-2xs justify-between")}>
      <Link
        href="/"
        className="nova-logo inline-flex min-h-(--size-hit) items-center text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Nova
      </Link>
      <div className="flex items-start">
        <IconLink href={searchHref} icon="search" label="검색" />
        {menu}
      </div>
    </header>
  );
}
