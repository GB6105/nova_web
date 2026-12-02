import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

// Figma Admin/NavItem (40:57). 관리자 왼쪽 메뉴 항목. 현재 화면은 active.
type NavItemProps = {
  href: string;
  active?: boolean;
  children: ReactNode;
};

export function NavItem({ href, active = false, children }: NavItemProps) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "flex min-h-11 items-center lg:min-h-10 rounded-sm px-(--space-sm) nova-label focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        active ? "bg-paper-3 text-ink" : "text-ink-2",
      )}
    >
      {children}
    </Link>
  );
}
