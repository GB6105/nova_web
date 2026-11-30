import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon, type IconName } from "./icon";

// Figma BottomBar (39:103). Prev/Next On·Off 4개 variant. 지시서 3·4장의 ReaderNavBar.
// Figma 설명: 열람 화면 하단에 항상 고정. 왼쪽 댓글 수·평가, 오른쪽 이전화(<)·다음화(>).
// 첫 회차는 이전화, 최신 회차는 다음화 비활성(aria-disabled, 누를 수 없음) → prevHref/nextHref가 없으면 비활성.
type ReaderNavBarProps = {
  commentCount: number;
  commentsHref?: string;
  ratingHref?: string;
  prevHref?: string;
  nextHref?: string;
  // 다음화 버튼 자리를 직접 채운다(예: 이동 대신 게이트를 여는 버튼). 주면 nextHref는 쓰지 않는다.
  nextSlot?: ReactNode;
  // 기본 fixed(화면 바닥). 카탈로그 미리보기는 static.
  position?: "fixed" | "static";
  className?: string;
};

export const NAV_BUTTON_CLASS = "inline-flex size-(--size-control) items-center justify-center rounded-full border border-rule";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function Count({ icon, href, children }: { icon: IconName; href?: string; children: React.ReactNode }) {
  const cls = cx("flex min-h-(--size-hit) w-18 items-center gap-(--space-2xs) text-ink", FOCUS);
  const inner = (
    <>
      <Icon name={icon} size={20} />
      <span className="nova-label">{children}</span>
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <span className={cls}>{inner}</span>
  );
}

function NavButton({ icon, label, href }: { icon: IconName; label: string; href?: string }) {
  const base = NAV_BUTTON_CLASS;
  if (href) {
    return (
      <Link href={href} aria-label={label} className={cx(base, "text-ink", FOCUS)}>
        <Icon name={icon} />
      </Link>
    );
  }
  return (
    <span role="link" aria-disabled="true" aria-label={label} className={cx(base, "cursor-not-allowed text-ink")}>
      <Icon name={icon} className="opacity-30" />
    </span>
  );
}

export function ReaderNavBar({
  commentCount,
  commentsHref,
  ratingHref,
  prevHref,
  nextHref,
  nextSlot,
  position = "fixed",
  className,
}: ReaderNavBarProps) {
  return (
    <nav
      aria-label="회차 이동"
      className={cx(
        "safe-bottom w-full border-t border-rule bg-paper",
        position === "fixed" && "fixed inset-x-0 bottom-0 z-20",
        className,
      )}
    >
      {/* 데스크톱에서는 본문 열(680)과 같은 폭으로 가운데에 모은다 */}
      <div className="page-x mx-auto flex max-w-read items-center justify-between py-(--space-sm)">
        <div className="flex items-center">
          <Count icon="chat" href={commentsHref}>
            {/* 아이콘은 aria-hidden이라 숫자만 읽히지 않도록 '댓글 N개'를 화면 밖 글자로 보탠다 */}
            <span className="sr-only">댓글 </span>
            {commentCount}
            <span className="sr-only">개</span>
          </Count>
          <Count icon="star" href={ratingHref}>
            평가
          </Count>
        </div>
        <div className="flex items-start gap-(--space-sm)">
          <NavButton icon="back" label="이전화" href={prevHref} />
          {nextSlot ?? <NavButton icon="chevron-right" label="다음화" href={nextHref} />}
        </div>
      </div>
    </nav>
  );
}
