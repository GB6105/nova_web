import Link from "next/link";
import type { ComponentProps } from "react";
import { Icon } from "./icon";

// Figma ReaderTopBar (37:25). 뷰어 상단 바: 뒤로 + 작품·회차 제목 + 읽기 설정(오른쪽). 높이 56.
// Figma 설명의 '스크롤 내리면 숨기고 올리면 보임'은 뷰어 화면에서 구현한다(이 컴포넌트는 모양만).
const HIT =
  "inline-flex size-(--size-hit) shrink-0 items-center justify-center text-ink " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

type ReaderTopBarProps = {
  work: string;
  episode: string;
  backHref: string;
  onSettingsClick?: ComponentProps<"button">["onClick"];
};

export function ReaderTopBar({ work, episode, backHref, onSettingsClick }: ReaderTopBarProps) {
  return (
    <header className="flex h-14 items-center gap-(--space-2xs) border-b border-rule bg-paper px-(--space-2xs)">
      <Link href={backHref} className={HIT}>
        <Icon name="back" label="뒤로" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col whitespace-nowrap">
        <p className="nova-meta truncate text-ink-2">{work}</p>
        <p className="nova-label truncate text-ink">{episode}</p>
      </div>
      <button type="button" className={HIT} onClick={onSettingsClick}>
        <Icon name="sliders" label="읽기 설정" />
      </button>
    </header>
  );
}
