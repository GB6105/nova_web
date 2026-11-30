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

// 서버·hydration 중에는 false, hydration이 끝난 뒤에는 true. 뷰포트에 따라 갈리는 UI(모바일 시트/데스크톱 대화상자)를
// 판정이 끝난 뒤에만 그려 잘못된 쪽이 먼저 열리지 않게 한다.
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
