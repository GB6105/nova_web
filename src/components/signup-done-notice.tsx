"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { Notice } from "@/components/ui/notice";
import { SIGNUP_DONE_KEY, shouldShowSignupDone } from "@/lib/signup";

const SHOW_MS = 8000;

// 가입을 마치고 돌아온 화면에 안내를 한 번 보인다(Figma C6). 상단바 아래에 뜨는 fixed 오버레이라 레이아웃 자리를 차지하지 않는다
// (사라질 때 화면이 밀리지 않는다). 가입 화면이 sessionStorage에 남긴 플래그(돌아갈 경로·시각)를 읽고 지우므로
// 새로고침하면 다시 나오지 않고, 경로가 다르거나 몇 분이 지난 플래그는 무시한다.
// 8초 뒤, 닫기 버튼을 누르면, 다른 화면으로 이동하면 사라진다.
// role=status 영역은 처음부터 있고 내용만 나중에 채워 보조 기술이 변경을 읽게 한다.
export function SignupDoneNotice() {
  // usePathname은 요청 시점 값이라 Cache Components에서는 Suspense 안에서만 쓴다.
  return (
    <Suspense>
      <NoticeInner />
    </Suspense>
  );
}

const MESSAGE = "가입했어요. 이어서 읽어요.";

function NoticeInner() {
  const pathname = usePathname();
  const [shownOn, setShownOn] = useState<string | null>(null);
  // 마우스를 올렸거나 키보드 초점이 안에 있는 동안에는 자동으로 지우지 않는다(둘 중 하나라도 참이면 멈춘다).
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;

  useEffect(() => {
    // StrictMode에서 effect가 두 번 돌아도 플래그를 한 번만 쓰도록, 읽기와 지우기를 타이머 콜백 안에서 한다.
    const showTimer = setTimeout(() => {
      let show = false;
      try {
        const raw = sessionStorage.getItem(SIGNUP_DONE_KEY);
        if (raw !== null) sessionStorage.removeItem(SIGNUP_DONE_KEY);
        show = shouldShowSignupDone(raw, window.location.pathname, Date.now());
      } catch {
        // 저장소를 못 읽으면 안내를 생략한다.
      }
      if (show) setShownOn(window.location.pathname);
    }, 0);
    return () => clearTimeout(showTimer);
  }, []);

  useEffect(() => {
    if (shownOn === null || paused) return;
    const hideTimer = setTimeout(() => setShownOn(null), SHOW_MS);
    return () => clearTimeout(hideTimer);
  }, [shownOn, paused]);

  const visible = shownOn !== null && shownOn === pathname;
  return (
    <>
      {/* 낭독용 영역: 처음부터 있고 문구만 나중에 채운다. 닫기 버튼은 이 영역 밖에 둔다. */}
      <div role="status" className="sr-only">
        {visible ? MESSAGE : ""}
      </div>
      <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+var(--size-control)+var(--space-xs)+var(--space-xs))] z-30 page-x lg:top-[calc(var(--size-control)+var(--space-xl))]">
        {visible && (
          <div
            className="pointer-events-auto mx-auto max-w-page rounded-md shadow-dialog"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setFocused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
            }}
          >
            <Notice
              action={
                <IconButton
                  icon="close"
                  label="닫기"
                  onClick={() => {
                    setShownOn(null);
                    setHovered(false);
                    setFocused(false);
                  }}
                />
              }
            >
              {MESSAGE}
            </Notice>
          </div>
        )}
      </div>
    </>
  );
}
