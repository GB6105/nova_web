"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useIsDesktop } from "@/components/use-is-desktop";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { ListRow } from "@/components/ui/list-row";
import { ToggleRow } from "@/components/ui/toggle-row";
import { settingsStore } from "@/lib/reader-settings-store";
import {
  clampFontSize,
  FONT_SIZE_MAX,
  FONT_SIZE_MIN,
  LINE_SPACING_LABEL,
  LINE_SPACING_ORDER,
  parseSettings,
  READER_SETTINGS_CHANGED_EVENT,
  type LineSpacing,
  type ReaderSettings,
} from "@/lib/reader-settings";

function SettingsPanel({
  settings,
  onChange,
}: {
  settings: ReaderSettings;
  onChange: (next: ReaderSettings) => void;
}) {
  const [spacingOpen, setSpacingOpen] = useState(false);
  const name = useId();
  return (
    <div className="flex flex-col gap-(--space-md)">
      <h2 className="nova-title text-ink">읽기 설정</h2>
      <div className="flex items-center justify-between gap-(--space-sm)">
        <p className="nova-body whitespace-nowrap text-ink">글자 크기</p>
        <div className="flex items-center gap-(--space-xs)">
          <Button
            variant="secondary"
            disabled={settings.size <= FONT_SIZE_MIN}
            onClick={() => onChange({ ...settings, size: clampFontSize(settings.size - 1) })}
          >
            작게
          </Button>
          <span aria-hidden className="nova-label min-w-5 text-center text-ink">
            {settings.size}
          </span>
          <span aria-live="polite" className="sr-only">
            글자 크기 {settings.size}
          </span>
          <Button
            variant="secondary"
            disabled={settings.size >= FONT_SIZE_MAX}
            onClick={() => onChange({ ...settings, size: clampFontSize(settings.size + 1) })}
          >
            크게
          </Button>
        </div>
      </div>
      <div>
        <ListRow
          label="줄간격"
          value={LINE_SPACING_LABEL[settings.leading]}
          onClick={() => setSpacingOpen((v) => !v)}
          expanded={spacingOpen}
        />
        {spacingOpen && (
          <div role="radiogroup" aria-label="줄간격" className="flex flex-col">
            {LINE_SPACING_ORDER.map((value: LineSpacing) => (
              <label
                key={value}
                className="flex min-h-(--size-hit) cursor-pointer items-center justify-between gap-(--space-sm) border-b border-rule has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
              >
                <span className="nova-body text-ink">{LINE_SPACING_LABEL[value]}</span>
                <input
                  type="radio"
                  name={name}
                  value={value}
                  checked={settings.leading === value}
                  onChange={() => onChange({ ...settings, leading: value })}
                  className="peer sr-only"
                />
                {settings.leading === value && <Icon name="check" className="text-accent" />}
              </label>
            ))}
          </div>
        )}
      </div>
      <ToggleRow
        label="어두운 화면"
        description="밤에 읽기 편하게 바꿔요"
        checked={settings.dark}
        onChange={(e) => onChange({ ...settings, dark: e.target.checked })}
        className="py-(--space-sm)"
      />
    </div>
  );
}

function subscribeSettings(notify: () => void) {
  const onStorage = () => {
    settingsStore.invalidate(); // 다른 탭이 바꾼 값이므로 저장소를 다시 읽는다
    notify();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(READER_SETTINGS_CHANGED_EVENT, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(READER_SETTINGS_CHANGED_EVENT, notify);
  };
}

// 상단바 오른쪽 읽기 설정 버튼. 모바일은 바텀시트, 1024 이상은 버튼 아래 오른쪽 정렬 팝오버(폭 360).
// 설정은 뷰어 요소([data-reader])에 적용하고 localStorage에 저장한다. 첫 화면의 적용은 레이아웃의 인라인 스크립트가 한다.
export function ReaderSettingsButton() {
  const desktop = useIsDesktop();
  // 열린 방식(모바일 시트/데스크톱 팝오버)을 함께 저장해, 화면 폭이 바뀌면 자연스럽게 닫힌 상태가 된다.
  const [openMode, setOpenMode] = useState<"mobile" | "desktop" | null>(null);
  const mode = desktop ? "desktop" : "mobile";
  const open = openMode === mode;
  const setOpen = (value: boolean) => setOpenMode(value ? mode : null);
  const raw = useSyncExternalStore(subscribeSettings, settingsStore.read, () => "");
  const settings = useMemo(() => parseSettings(raw || null), [raw]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  function change(next: ReaderSettings) {
    // 저장소에 쓰지 못해도(차단·용량 초과) 메모리에 남아 이번 방문 동안은 패널과 뷰어에 반영된다.
    settingsStore.write(next);
    window.dispatchEvent(new Event(READER_SETTINGS_CHANGED_EVENT)); // 패널은 구독으로, 뷰어는 ReaderRoot가 다시 적용한다
  }

  // 데스크톱 팝오버: 바깥 클릭·Escape로 닫고, 열면 첫 조작 요소로 초점을 옮긴다.
  useEffect(() => {
    if (!open || !desktop) return;
    popRef.current?.querySelector<HTMLElement>("button:not([disabled]), input")?.focus();
    function onPointerDown(e: PointerEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpenMode(null);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenMode(null);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, desktop]);

  return (
    <div
      ref={wrapRef}
      className="relative"
      onBlur={(e) => {
        // 팝오버는 비모달이라 초점이 밖으로 나가면 닫는다(바깥 클릭은 pointerdown이 처리: relatedTarget이 없으면 무시).
        const to = e.relatedTarget as Node | null;
        if (desktop && open && to && !wrapRef.current?.contains(to)) setOpenMode(null);
      }}
    >
      <IconButton
        ref={buttonRef}
        icon="sliders"
        label="읽기 설정"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      />
      {desktop ? (
        open && (
          <div
            ref={popRef}
            role="dialog"
            aria-label="읽기 설정"
            className="absolute top-full right-[calc(var(--space-3xl)+var(--space-2xs))] z-30 mt-(--space-xs) w-90 max-w-[calc(100vw-2*var(--space-md))] rounded-lg border border-rule bg-paper p-(--space-lg) text-ink shadow-dialog dark:bg-paper-2"
          >
            <SettingsPanel settings={settings} onChange={change} />
          </div>
        )
      ) : (
        <BottomSheet open={open} onClose={() => setOpen(false)} label="읽기 설정">
          <div className="px-(--space-2xs) pb-(--space-md)">
            <SettingsPanel settings={settings} onChange={change} />
          </div>
        </BottomSheet>
      )}
    </div>
  );
}
