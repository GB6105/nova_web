import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { IconButton, IconLink } from "./icon-button";

// Figma TopBar (37:24). Type=Home(로고 + 검색·메뉴) / Back(뒤로 + 화면 제목 + 선택적 더보기). 높이 56.
// 메뉴·더보기 버튼은 슬롯(menu·action)으로 받는다. 동작이 있는 버튼은 "use client" 파일의 컴포넌트
// (예: <MenuButton />, 안에서 IconButton에 onClick을 단다)를 넣는다. 슬롯이 없으면 그 자리를 그리지 않는다.
// 좌우는 노치(가로 모드) safe-area만큼 더 띄운다. 화면 위에 고정할 때는 감싸는 쪽이 safe-top을 준다.
const BAR = "flex h-14 items-center border-b border-rule bg-paper";

type TopBarProps =
  | { type?: "home"; searchHref?: string; menu?: ReactNode }
  | {
      type: "back";
      title: string;
      backHref: string;
      // 주면 뒤로 버튼이 링크 대신 이 동작을 한다(가입 화면의 이전 단계). "use client" 부모에서만 넘길 수 있다.
      onBack?: () => void;
      // 화면 제목이 따로 있어 상단바 제목을 h1로 두면 h1이 중복될 때 "p"로 한다.
      titleAs?: "h1" | "p";
      action?: ReactNode;
    };

export function TopBar(props: TopBarProps) {
  if (props.type === "back") {
    const { title, backHref, onBack, titleAs = "h1", action } = props;
    const Title = titleAs;
    return (
      <header className={cx(BAR, "safe-x-2xs")}>
        {onBack ? (
          <IconButton icon="back" label="뒤로" onClick={onBack} />
        ) : (
          <IconLink href={backHref} icon="back" label="뒤로" />
        )}
        <Title className="nova-item min-w-0 flex-1 truncate text-ink">{title}</Title>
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
        {searchHref && <IconLink href={searchHref} icon="search" label="검색" />}
        {menu}
      </div>
    </header>
  );
}
