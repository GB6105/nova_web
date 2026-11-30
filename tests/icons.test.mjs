// 아이콘 이름 목록(icon.tsx ICON_NAMES)과 public/icons/*.svg 파일이 1:1로 맞는지 확인한다.
// Icon은 CSS mask로 /icons/<name>.svg를 쓰므로 파일이 없으면 오류 없이 빈칸만 그려진다.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const source = readFileSync(new URL("../src/components/ui/icon.tsx", import.meta.url), "utf8");
const block = source.match(/export const ICON_NAMES = \[([\s\S]*?)\] as const;/);
const names = [...block[1].matchAll(/"([a-z-]+)"/g)].map((m) => m[1]).sort();
const files = readdirSync(new URL("../public/icons", import.meta.url))
  .filter((f) => f.endsWith(".svg"))
  .map((f) => f.replace(/\.svg$/, ""))
  .sort();

test("ICON_NAMES와 public/icons 파일이 같다", () => {
  assert.equal(names.length, 23);
  assert.deepEqual(files, names);
});

test("아이콘 SVG는 Figma 원본 그대로 24×24다", () => {
  for (const name of names) {
    const svg = readFileSync(new URL(`../public/icons/${name}.svg`, import.meta.url), "utf8");
    assert.match(svg, /width="24" height="24" viewBox="0 0 24 24"/, name);
  }
});
