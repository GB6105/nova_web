// globals.css의 디자인 토큰이 Figma 변수 목록(이름)과 맞는지 확인한다.
// 목록·값은 Figma nova_web 파일의 컬렉션 nova·nova/size와 텍스트 스타일 nova/*에서 가져온 것이다(2026-11-30).
// light 색·크기·텍스트 스타일은 get_variable_defs 결과와 대조했고, dark 색은 Figma dark 모드 값을 그대로 고정했다.
// Figma에 변수를 추가·삭제하면 이 목록과 globals.css를 함께 고친다.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

const COLORS = [
  "paper", "paper-2", "paper-3", "ink", "ink-2", "rule", "accent", "accent-ink",
  "kakao", "kakao-ink", "scrim", "on-image", "on-image-2", "danger",
].map((n) => `--color-${n}`);
const SIZES = [
  ...["2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl"].map((n) => `--space-${n}`),
  ...["sm", "md", "lg", "full"].map((n) => `--radius-${n}`),
  "--size-control",
  "--size-hit",
];
const TEXT_STYLES = ["display", "title", "section", "item", "read", "quote", "body", "control", "label", "meta"];

function block(selector) {
  const start = css.indexOf(`${selector} {`);
  assert.notEqual(start, -1, `${selector} 블록이 없다`);
  return css.slice(start, css.indexOf("}", start));
}
const declared = (text, prefix) =>
  [...text.matchAll(new RegExp(`(${prefix}[a-z0-9-]+)\\s*:`, "g"))].map((m) => m[1]).sort();

test("light 토큰은 Figma 변수 이름 그대로다", () => {
  const theme = block("@theme static");
  assert.deepEqual(declared(theme, "--color-"), [...COLORS].sort());
  assert.deepEqual(declared(theme, "--(?:space|radius|size)-"), [...SIZES].sort());
});

test("dark 블록은 색 14개를 빠짐없이 덮어쓴다", () => {
  assert.deepEqual(declared(block('[data-theme="dark"]'), "--color-"), [...COLORS].sort());
});

test("dark는 OS 설정이 아니라 data-theme으로만 켠다", () => {
  assert.doesNotMatch(css, /prefers-color-scheme/);
  assert.match(css, /@custom-variant dark \(&:where\(\[data-theme="dark"\], \[data-theme="dark"\] \*\)\);/);
});

test("텍스트 스타일 nova/* 10종이 유틸리티로 있다", () => {
  for (const name of TEXT_STYLES) assert.match(css, new RegExp(`@utility nova-${name} \\{`), `nova-${name}`);
});

// ---- 값 검사 ----
const LIGHT = {
  paper: "#fbfafe", "paper-2": "#f2f0f9", "paper-3": "#e7e4f3", ink: "#16133a", "ink-2": "#5a5678",
  rule: "#dedaec", accent: "#26206b", "accent-ink": "#fbfafe", kakao: "#fee500", "kakao-ink": "#191600",
  scrim: "#0d0b1e", "on-image": "#f7f4ff", "on-image-2": "#cfcae8", danger: "#b42318",
};
const DARK = {
  paper: "#0d0b1e", "paper-2": "#17143a", "paper-3": "#221e4e", ink: "#f7f4ff", "ink-2": "#b9b3db",
  rule: "#2e2a5e", accent: "#e6c47a", "accent-ink": "#0d0b1e", kakao: "#fee500", "kakao-ink": "#191600",
  scrim: "#0d0b1e", "on-image": "#f7f4ff", "on-image-2": "#cfcae8", danger: "#f4a79d",
};
const SIZE_VALUES = {
  "--space-2xs": "4px", "--space-xs": "8px", "--space-sm": "12px", "--space-md": "16px",
  "--space-lg": "20px", "--space-xl": "24px", "--space-2xl": "32px", "--space-3xl": "40px",
  "--radius-sm": "8px", "--radius-md": "14px", "--radius-lg": "20px", "--radius-full": "999px",
  "--size-control": "48px", "--size-hit": "44px",
};
// 글자 크기는 Figma px ÷ 16 = rem
const TEXT_SPEC = {
  display: { font: "serif", size: 30, weight: 700, leading: "1.3" },
  title: { font: "serif", size: 20, weight: 700, leading: "1.35" },
  section: { font: "serif", size: 20, weight: 600, leading: "1.35" },
  item: { font: "serif", size: 16, weight: 600, leading: "1.4" },
  read: { font: "serif", size: 17, weight: 400, leading: "1.85" },
  quote: { font: "serif", size: 18, weight: 400, leading: "1.65" },
  body: { font: "sans", size: 16, weight: 400, leading: "1.6" },
  control: { font: "sans", size: 16, weight: 600, leading: "1" },
  label: { font: "sans", size: 14, weight: 500, leading: "1.4" },
  meta: { font: "sans", size: 13, weight: 400, leading: "1.45" },
};

const valueOf = (text, name) => {
  const m = text.match(new RegExp(`${name}:\\s*([^;]+);`));
  assert.ok(m, `${name} 값이 없다`);
  return m[1].trim();
};

test("light 색 값이 Figma와 같다", () => {
  const theme = block("@theme static");
  for (const [n, v] of Object.entries(LIGHT)) assert.equal(valueOf(theme, `--color-${n}`), v, `light ${n}`);
});

test("dark 색 값이 Figma와 같다", () => {
  const dark = block('[data-theme="dark"]');
  for (const [n, v] of Object.entries(DARK)) assert.equal(valueOf(dark, `--color-${n}`), v, `dark ${n}`);
});

test("여백·모서리·크기 값이 Figma와 같다", () => {
  const theme = block("@theme static");
  for (const [n, v] of Object.entries(SIZE_VALUES)) assert.equal(valueOf(theme, n), v, n);
});

test("Tailwind 기본 radius를 비워 토큰 4종만 남긴다", () => {
  assert.match(block("@theme static"), /--radius-\*:\s*initial;/);
});

test("텍스트 스타일 속성이 Figma와 같다", () => {
  for (const [name, spec] of Object.entries(TEXT_SPEC)) {
    const b = block(`@utility nova-${name}`);
    assert.equal(valueOf(b, "font-family"), `var(--font-${spec.font})`, `${name} font-family`);
    assert.equal(valueOf(b, "font-size").split(" ")[0], `${spec.size / 16}rem`, `${name} font-size`);
    assert.equal(valueOf(b, "font-weight"), String(spec.weight), `${name} font-weight`);
    assert.equal(valueOf(b, "line-height"), spec.leading, `${name} line-height`);
  }
});

test("fonts.ts의 변수 이름과 globals.css의 var(--font-…)가 일치한다", () => {
  const fonts = readFileSync(new URL("../src/lib/fonts.ts", import.meta.url), "utf8");
  const fromFonts = [...fonts.matchAll(/variable:\s*"(--font-[a-z-]+)"/g)].map((m) => m[1]).sort();
  const theme = block("@theme static");
  const fromCss = [...theme.matchAll(/--font-(?:sans|serif|logo):\s*var\((--font-[a-z-]+)\)/g)].map((m) => m[1]).sort();
  assert.equal(fromFonts.length, 3);
  assert.deepEqual(fromCss, fromFonts);
});
