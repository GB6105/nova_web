"use client";

import { useEffect } from "react";

// 주소의 #id가 이 컴포넌트와 같은 영역을 가리키면 그 위치로 스크롤한다.
// 회차 본문은 Suspense로 나중에 스트리밍되므로 브라우저 기본 해시 스크롤이 동작하지 않는다
// (가입 후 '#episode-end'로 돌아올 때 회차 맨 위에 머무는 문제).
export function ScrollToHash({ id }: { id: string }) {
  useEffect(() => {
    if (window.location.hash === `#${id}`) {
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    }
  }, [id]);
  return null;
}
