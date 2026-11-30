"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Notice } from "@/components/ui/notice";
import { SIGNUP_DONE_KEY } from "@/lib/signup";

const SHOW_MS = 8000;

// 가입을 마치고 돌아온 화면에 안내를 한 번 보인다(Figma C6). 가입 화면이 sessionStorage에 남긴 플래그를 읽고 지우므로
// 새로고침하면 다시 나오지 않는다. 8초 뒤, 또는 다른 화면으로 이동하면 사라진다.
// inline: 본문 열 안에 그대로 끼운다(뷰어). 기본(page)은 사이트 화면 위에 폭 1040 안쪽으로 보인다.
export function SignupDoneNotice({ inline = false }: { inline?: boolean }) {
  // usePathname은 요청 시점 값이라 Cache Components에서는 Suspense 안에서만 쓴다.
  return (
    <Suspense>
      <NoticeInner inline={inline} />
    </Suspense>
  );
}

function NoticeInner({ inline }: { inline: boolean }) {
  const pathname = usePathname();
  const [shownOn, setShownOn] = useState<string | null>(null);

  useEffect(() => {
    // StrictMode에서 effect가 두 번 돌아도 플래그를 한 번만 쓰도록, 읽기와 지우기를 타이머 콜백 안에서 한다.
    const showTimer = setTimeout(() => {
      let flagged = false;
      try {
        flagged = sessionStorage.getItem(SIGNUP_DONE_KEY) === "1";
        if (flagged) sessionStorage.removeItem(SIGNUP_DONE_KEY);
      } catch {
        // 저장소를 못 읽으면 안내를 생략한다.
      }
      if (flagged) setShownOn(window.location.pathname);
    }, 0);
    return () => clearTimeout(showTimer);
  }, []);

  useEffect(() => {
    if (shownOn === null) return;
    const hideTimer = setTimeout(() => setShownOn(null), SHOW_MS);
    return () => clearTimeout(hideTimer);
  }, [shownOn]);

  if (shownOn === null || shownOn !== pathname) return null;
  if (inline) {
    return (
      <div role="status">
        <Notice>가입했어요. 이어서 읽어요.</Notice>
      </div>
    );
  }
  return (
    <div role="status" className="page-x pt-(--space-md)">
      <div className="mx-auto max-w-page">
        <Notice>가입했어요. 이어서 읽어요.</Notice>
      </div>
    </div>
  );
}
