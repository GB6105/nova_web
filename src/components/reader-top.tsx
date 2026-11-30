"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ReaderTopBar } from "@/components/ui/reader-top-bar";
import { cx } from "@/lib/cx";

// 열람 화면 상단바: 화면 위에 고정하고, 아래로 스크롤하면 숨기고 위로 스크롤하면 보인다(Figma ReaderTopBar 설명).
// 키보드 초점이 바 안(설정 버튼·팝오버 포함)에 있으면 숨기지 않는다. motion-reduce에서는 애니메이션 없이 바뀐다.
// 자리는 같은 높이의 빈 칸이 차지해 본문이 가려지지 않는다.
const THRESHOLD = 8;

export function ReaderTop({
  work,
  episode,
  backHref,
  settings,
}: {
  work: string;
  episode: string;
  backHref: string;
  settings?: ReactNode;
}) {
  const [hidden, setHidden] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    function onScroll() {
      const y = window.scrollY;
      const delta = y - last;
      if (y <= 0) setHidden(false);
      else if (Math.abs(delta) >= THRESHOLD) {
        if (delta < 0) setHidden(false);
        else if (!barRef.current?.contains(document.activeElement)) setHidden(true);
        last = y;
      }
    }
    const show = () => setHidden(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    const bar = barRef.current;
    bar?.addEventListener("focusin", show);
    return () => {
      window.removeEventListener("scroll", onScroll);
      bar?.removeEventListener("focusin", show);
    };
  }, []);

  return (
    <>
      <div
        ref={barRef}
        className={cx(
          "safe-top fixed inset-x-0 top-0 z-20 bg-paper transition-transform duration-200 motion-reduce:transition-none",
          hidden && "-translate-y-full",
        )}
      >
        <ReaderTopBar work={work} episode={episode} backHref={backHref} settings={settings} />
      </div>
      {/* 고정 바가 차지한 높이(56 + 상단 safe-area)만큼 본문을 내린다 */}
      <div aria-hidden className="safe-top box-content h-[calc(var(--size-control)+var(--space-xs))]" />
    </>
  );
}
