"use client";

import { useSyncExternalStore } from "react";

// 모바일(바텀시트) ↔ 데스크톱(대화상자·팝오버) 전환 기준. 1024px 이상이 데스크톱이다. 뷰포트 판정은 이 한 곳에서 한다.
const QUERY = "(min-width: 1024px)";

export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(QUERY);
      mq.addEventListener("change", notify);
      return () => mq.removeEventListener("change", notify);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
