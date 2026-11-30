import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyDocumentTheme,
  applySettings,
  clampFontSize,
  DEFAULT_SETTINGS,
  LINE_SPACING_RATIO,
  parseSettings,
  READER_SETTINGS_INIT_SCRIPT,
  READER_SETTINGS_KEY,
  serializeSettings,
} from "../src/lib/reader-settings.ts";

test("글자 크기는 14~24로 제한하고 정수로 맞춘다", () => {
  assert.equal(clampFontSize(17), 17);
  assert.equal(clampFontSize(10), 14);
  assert.equal(clampFontSize(99), 24);
  assert.equal(clampFontSize(17.6), 18);
  assert.equal(clampFontSize(Number.NaN), 17);
});

test("저장값 파싱: 없거나 깨지면 기본값, 일부만 깨지면 나머지는 살린다", () => {
  assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings(""), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings("{not json"), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings("123"), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings('{"size":20,"leading":"loose","dark":true}'), { size: 20, leading: "loose", dark: true });
  assert.deepEqual(parseSettings('{"size":"20","leading":"wide","dark":"yes"}'), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings('{"size":99,"leading":"tight"}'), { size: 24, leading: "tight", dark: false });
});

test("직렬화한 값은 다시 같은 설정으로 읽힌다", () => {
  const s = { size: 22, leading: "tight", dark: true };
  assert.deepEqual(parseSettings(serializeSettings(s)), s);
});

function fakeEl() {
  const vars = {};
  const attrs = {};
  return {
    vars,
    attrs,
    style: { setProperty: (k, v) => (vars[k] = v) },
    setAttribute: (k, v) => (attrs[k] = v),
    removeAttribute: (k) => delete attrs[k],
  };
}

test("인라인 스크립트는 parseSettings + applySettings와 같은 결과를 낸다", () => {
  const cases = [null, "{bad", '{"size":20,"leading":"loose","dark":true}', '{"size":3,"leading":"x"}', '{"dark":true}'];
  for (const raw of cases) {
    const viaScript = fakeEl();
    const scriptRoot = fakeEl();
    const document = { currentScript: { parentElement: viaScript }, documentElement: scriptRoot };
    const localStorage = { getItem: (k) => (k === READER_SETTINGS_KEY ? raw : null) };
    new Function("document", "localStorage", READER_SETTINGS_INIT_SCRIPT)(document, localStorage);
    const viaLib = fakeEl();
    const libRoot = fakeEl();
    const parsed = parseSettings(raw);
    applySettings(viaLib, parsed);
    applyDocumentTheme(libRoot, parsed.dark);
    assert.deepEqual(
      { v: viaScript.vars, a: viaScript.attrs, root: scriptRoot.attrs },
      { v: viaLib.vars, a: viaLib.attrs, root: libRoot.attrs },
      String(raw),
    );
  }
  assert.equal(LINE_SPACING_RATIO.normal, 1.85);
});

test("저장소를 읽다 예외가 나도 스크립트는 조용히 넘어간다", () => {
  const el = fakeEl();
  const localStorage = { getItem: () => { throw new Error("blocked"); } };
  new Function("document", "localStorage", READER_SETTINGS_INIT_SCRIPT)({ currentScript: { parentElement: el }, documentElement: fakeEl() }, localStorage);
  assert.deepEqual(el.vars, {});
});
