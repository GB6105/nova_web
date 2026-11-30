import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import { Icon, type IconName } from "./icon";

// 글자 없이 아이콘만 있는 버튼·링크(상단바의 뒤로·검색·메뉴·더보기·읽기 설정 등). 터치 영역 44, 포커스 링 공통.
// label은 보조 기술에 읽히는 이름이다. onClick을 넘기려면 부르는 쪽이 클라이언트 컴포넌트여야 한다.
export const ICON_HIT =
  "inline-flex size-(--size-hit) shrink-0 items-center justify-center text-ink " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

type IconButtonProps = Omit<ComponentProps<"button">, "children"> & { icon: IconName; label: string };

export function IconButton({ icon, label, className, type = "button", ...rest }: IconButtonProps) {
  return (
    <button type={type} className={cx(ICON_HIT, className)} {...rest}>
      <Icon name={icon} label={label} />
    </button>
  );
}

type IconLinkProps = Omit<ComponentProps<typeof Link>, "children"> & { icon: IconName; label: string };

export function IconLink({ icon, label, className, ...rest }: IconLinkProps) {
  return (
    <Link className={cx(ICON_HIT, className)} {...rest}>
      <Icon name={icon} label={label} />
    </Link>
  );
}
