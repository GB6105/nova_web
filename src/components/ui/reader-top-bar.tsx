import type { ReactNode } from "react";
import { IconLink } from "./icon-button";

// Figma ReaderTopBar (37:25). 뷰어 상단 바: 뒤로 + 작품·회차 제목 + 읽기 설정(오른쪽). 높이 56.
// Figma 설명의 '스크롤 내리면 숨기고 올리면 보임'은 뷰어 화면에서 구현한다(이 컴포넌트는 모양만).
// 읽기 설정 버튼은 settings 슬롯으로 받는다. 동작이 있는 버튼은 "use client" 파일의 컴포넌트(예: <ReaderSettingsButton />)를 넣는다.
// 좌우는 노치(가로 모드) safe-area만큼 더 띄운다. 화면 위에 고정할 때는 감싸는 쪽이 safe-top을 준다.
type ReaderTopBarProps = {
  work: string;
  episode: string;
  backHref: string;
  settings?: ReactNode;
};

export function ReaderTopBar({ work, episode, backHref, settings }: ReaderTopBarProps) {
  return (
    <header className="safe-x-2xs flex h-14 items-center gap-(--space-2xs) border-b border-rule bg-paper">
      <IconLink href={backHref} icon="back" label="뒤로" />
      <div className="flex min-w-0 flex-1 flex-col whitespace-nowrap">
        <p className="nova-meta truncate text-ink-2">{work}</p>
        <p className="nova-label truncate text-ink">{episode}</p>
      </div>
      {settings}
    </header>
  );
}
