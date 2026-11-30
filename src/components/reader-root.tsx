"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import {
  applyDocumentTheme,
  applySettings,
  parseSettings,
  READER_SETTINGS_CHANGED_EVENT,
} from "@/lib/reader-settings";
import { settingsStore } from "@/lib/reader-settings-store";

// 열람 화면의 뷰어 요소([data-reader]). 저장된 읽기 설정(글자 크기·줄간격·어두운 화면)을 적용한다.
// - 첫 로드는 레이아웃의 인라인 스크립트가 hydration 전에 적용한다(깜빡임 방지).
// - 사이트 화면에서 Link로 들어오는 경우(soft navigation)에는 그 스크립트가 다시 실행되지 않으므로 여기서 적용한다.
// - 다른 탭에서 바꾼 경우(storage 이벤트)와 같은 탭의 설정 변경(READER_SETTINGS_CHANGED_EVENT)에도 다시 적용한다.
// - 어두운 화면은 <html>에도 달아 오버스크롤·스크롤바까지 어둡게 하고, 뷰어를 떠나면 되돌린다.
export function ReaderRoot({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    function apply() {
      // 저장소를 못 읽거나 쓰지 못해도 이번 방문에서 바꾼 값은 메모리에서 읽는다.
      const settings = parseSettings(settingsStore.read() || null);
      applySettings(el!, settings);
      applyDocumentTheme(document.documentElement, settings.dark);
    }
    apply();
    // 다른 탭이 바꾼 값이므로 메모리 값을 버리고 저장소를 다시 읽는다.
    const onStorage = () => {
      settingsStore.invalidate();
      apply();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(READER_SETTINGS_CHANGED_EVENT, apply);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(READER_SETTINGS_CHANGED_EVENT, apply);
      applyDocumentTheme(document.documentElement, false);
    };
  }, []);

  // 설정(data-theme·CSS 변수)은 스크립트와 effect가 DOM에 직접 적용하므로 서버 HTML과 다를 수 있다.
  return (
    <div ref={ref} data-reader suppressHydrationWarning className="min-h-dvh bg-paper text-ink">
      {children}
    </div>
  );
}
