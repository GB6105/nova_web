// 읽기 설정: 글자 크기·줄간격·어두운 화면. 기기별로 localStorage 한 키(JSON)에 저장한다(서버 저장 없음).
// @/ 별칭 없이 node:test로 바로 불러올 수 있게 둔다.

export const READER_SETTINGS_KEY = "nova.reader.settings";
// 같은 탭에서 설정을 바꿨을 때 ReaderRoot가 다시 적용하도록 알리는 이벤트(다른 탭은 storage 이벤트).
export const READER_SETTINGS_CHANGED_EVENT = "nova:reader-settings";

export const FONT_SIZE_MIN = 14;
export const FONT_SIZE_MAX = 24;
export const FONT_SIZE_DEFAULT = 17;

export type LineSpacing = "tight" | "normal" | "loose";

// 본문 line-height 배수. 보통은 Figma nova/read(1.85).
export const LINE_SPACING_RATIO: Record<LineSpacing, number> = { tight: 1.65, normal: 1.85, loose: 2.1 };
export const LINE_SPACING_LABEL: Record<LineSpacing, string> = { tight: "좁게", normal: "보통", loose: "넓게" };
export const LINE_SPACING_ORDER: LineSpacing[] = ["tight", "normal", "loose"];

export type ReaderSettings = { size: number; leading: LineSpacing; dark: boolean };

export const DEFAULT_SETTINGS: ReaderSettings = { size: FONT_SIZE_DEFAULT, leading: "normal", dark: false };

export function clampFontSize(value: number): number {
  if (!Number.isFinite(value)) return FONT_SIZE_DEFAULT;
  return Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, Math.round(value)));
}

function isLineSpacing(value: unknown): value is LineSpacing {
  return value === "tight" || value === "normal" || value === "loose";
}

// 저장값이 없거나 깨져 있으면 기본값. 필드마다 따로 검사해 일부만 깨진 경우 나머지는 살린다.
export function parseSettings(raw: string | null | undefined): ReaderSettings {
  if (!raw) return { ...DEFAULT_SETTINGS };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
  if (!data || typeof data !== "object") return { ...DEFAULT_SETTINGS };
  const d = data as Record<string, unknown>;
  return {
    size: typeof d.size === "number" ? clampFontSize(d.size) : DEFAULT_SETTINGS.size,
    leading: isLineSpacing(d.leading) ? d.leading : DEFAULT_SETTINGS.leading,
    dark: d.dark === true,
  };
}

export function serializeSettings(settings: ReaderSettings): string {
  return JSON.stringify({ size: settings.size, leading: settings.leading, dark: settings.dark });
}

type ThemedElement = {
  style: { setProperty(name: string, value: string): void };
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
};

// 뷰어 요소(data-reader)에 설정을 적용한다. 글자·줄간격은 CSS 변수, 어두운 화면은 data-theme="dark".
export function applySettings(el: ThemedElement, settings: ReaderSettings) {
  el.style.setProperty("--reader-size", `${settings.size / 16}rem`);
  el.style.setProperty("--reader-leading", String(LINE_SPACING_RATIO[settings.leading]));
  if (settings.dark) el.setAttribute("data-theme", "dark");
  else el.removeAttribute("data-theme");
}

// 어두운 화면일 때는 <html>에도 data-theme="dark"를 달아 배경(오버스크롤)과 color-scheme(스크롤바)까지 어둡게 한다.
// 뷰어를 떠나면(언마운트) 되돌린다.
export function applyDocumentTheme(root: Pick<ThemedElement, "setAttribute" | "removeAttribute">, dark: boolean) {
  if (dark) root.setAttribute("data-theme", "dark");
  else root.removeAttribute("data-theme");
}

// 첫 화면에서 설정이 바뀌며 깜빡이지 않도록, hydration 전에 실행하는 인라인 스크립트(뷰어 요소 안 첫 자식).
// 첫 HTML을 파싱할 때만 실행되므로, 화면 이동(soft navigation)으로 들어온 경우는 ReaderRoot가 같은 규칙으로 적용한다.
// parseSettings·applySettings와 같은 규칙이다(tests/reader-settings.test.mjs가 둘의 결과를 대조한다).
export const READER_SETTINGS_INIT_SCRIPT = `(function(){try{var el=document.currentScript.parentElement;var s={size:${FONT_SIZE_DEFAULT},leading:"normal",dark:false};var raw=localStorage.getItem(${JSON.stringify(READER_SETTINGS_KEY)});var d=null;try{d=raw?JSON.parse(raw):null}catch(x){}{if(d&&typeof d==="object"){if(typeof d.size==="number"&&isFinite(d.size))s.size=Math.min(${FONT_SIZE_MAX},Math.max(${FONT_SIZE_MIN},Math.round(d.size)));if(d.leading==="tight"||d.leading==="normal"||d.leading==="loose")s.leading=d.leading;if(d.dark===true)s.dark=true}}var r=${JSON.stringify(LINE_SPACING_RATIO)};el.style.setProperty("--reader-size",s.size/16+"rem");el.style.setProperty("--reader-leading",String(r[s.leading]));if(s.dark){el.setAttribute("data-theme","dark");document.documentElement.setAttribute("data-theme","dark")}}catch(e){}})()`;

type StorageLike = { getItem(key: string): string | null; setItem(key: string, value: string): void };

// 설정 저장소. localStorage가 막혀 있거나(차단) 가득 차서 setItem이 실패해도 이번 방문 동안은 바꾼 값이 유지되도록,
// 마지막으로 쓴 값을 메모리에 둔다(읽을 때 메모리가 우선). 다른 탭이 바꾼 경우(storage 이벤트)에는 invalidate()로 메모리를 비워
// 저장소의 값을 다시 읽는다. 값은 직렬화된 문자열이다(없으면 "").
export function createSettingsStore(getStorage: () => StorageLike | null) {
  let memory: string | null = null;
  return {
    read(): string {
      if (memory !== null) return memory;
      try {
        return getStorage()?.getItem(READER_SETTINGS_KEY) ?? "";
      } catch {
        return "";
      }
    },
    write(settings: ReaderSettings) {
      memory = serializeSettings(settings);
      try {
        getStorage()?.setItem(READER_SETTINGS_KEY, memory);
      } catch {
        // 저장하지 못해도 메모리 값으로 이번 방문 동안 유지된다(새로고침 뒤에는 기본값).
      }
    },
    invalidate() {
      memory = null;
    },
  };
}
