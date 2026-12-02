"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { Notice } from "@/components/ui/notice";
import { FLASH_KEY, readFlash } from "@/lib/flash";

const SHOW_MS = 8000;

// 화면 이동 뒤 한 번만 보이는 안내(닉네임을 바꿨어요·탈퇴했어요 등). 상단바 아래에 뜨는 fixed 오버레이라 레이아웃 자리를 차지하지 않는다.
// 가입 완료 안내(SignupDoneNotice)와 같은 방식이고, 플래그는 sessionStorage에 문구·경로·시각으로 남는다(src/lib/flash.ts).
// 마우스를 올리거나 초점이 안에 있는 동안은 자동으로 지우지 않고, 닫기 버튼이 있다. role=status 영역은 처음부터 두고 문구만 나중에 채운다.
export function FlashNotice() {
  return (
    <Suspense>
      <FlashInner />
    </Suspense>
  );
}

function FlashInner() {
  const pathname = usePathname();
  const [shown, setShown] = useState<{ text: string; path: string } | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // StrictMode에서 effect가 두 번 돌아도 플래그를 한 번만 쓰도록, 읽기와 지우기를 타이머 콜백 안에서 한다.
    const timer = setTimeout(() => {
      let text: string | null = null;
      try {
        const raw = sessionStorage.getItem(FLASH_KEY);
        text = readFlash(raw, window.location.pathname, Date.now());
        if (text !== null) sessionStorage.removeItem(FLASH_KEY);
      } catch {
        // 저장소를 못 읽으면 안내를 생략한다.
      }
      if (text !== null) setShown({ text, path: window.location.pathname });
    }, 0);
    return () => clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!shown || paused) return;
    const hide = setTimeout(() => setShown(null), SHOW_MS);
    return () => clearTimeout(hide);
  }, [shown, paused]);

  const visible = shown !== null && shown.path === pathname;
  return (
    <>
      <div role="status" className="sr-only">
        {visible ? shown.text : ""}
      </div>
      <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+var(--size-control)+var(--space-xs)+var(--space-xs))] z-30 page-x lg:top-[calc(var(--size-control)+var(--space-xl))]">
        {visible && (
          <div
            className="pointer-events-auto mx-auto max-w-page rounded-md shadow-dialog"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                previousFocus.current = event.relatedTarget instanceof HTMLElement ? event.relatedTarget : null;
              }
              setFocused(true);
            }}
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
                    const target = previousFocus.current?.isConnected ? previousFocus.current : document.querySelector<HTMLElement>("main");
                    if (target) {
                      const temporary = !target.hasAttribute("tabindex") && target.tagName === "MAIN";
                      if (temporary) target.setAttribute("tabindex", "-1");
                      target.focus({ preventScroll: true });
                      if (temporary) target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
                    }
                    setShown(null);
                    setHovered(false);
                    setFocused(false);
                  }}
                />
              }
            >
              {shown.text}
            </Notice>
          </div>
        )}
      </div>
    </>
  );
}
