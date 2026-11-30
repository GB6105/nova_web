// globals.css의 디자인 토큰이 Figma 변수 목록(이름)과 맞는지 확인한다.
// 목록은 Figma nova_web 파일의 컬렉션 nova·nova/size와 텍스트 스타일 nova/*에서 가져온 것이다(2026-11-30).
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
