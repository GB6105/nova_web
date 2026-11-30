import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyDocumentTheme,
  applySettings,
  clampFontSize,
  createSettingsStore,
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

test("설정 저장소: setItem이 실패해도 이번 방문에서는 바꾼 값이 유지된다", () => {
  const throwing = { getItem: () => null, setItem: () => { throw new Error("QuotaExceededError"); } };
  const store = createSettingsStore(() => throwing);
  assert.equal(store.read(), "");
  store.write({ size: 20, leading: "loose", dark: true });
  assert.deepEqual(parseSettings(store.read()), { size: 20, leading: "loose", dark: true });
  // 다른 탭이 바꾼 경우: 메모리를 비우면 저장소 값을 읽는다
  store.invalidate();
  assert.equal(store.read(), "");
});

test("설정 저장소: 저장소 접근 자체가 막혀도 던지지 않는다", () => {
  const blocked = createSettingsStore(() => null);
  blocked.write({ size: 18, leading: "tight", dark: false });
  assert.equal(parseSettings(blocked.read()).size, 18);
  const throwsOnGet = createSettingsStore(() => ({ getItem: () => { throw new Error("blocked"); }, setItem: () => {} }));
  assert.equal(throwsOnGet.read(), "");
});

test("설정 저장소: 정상 저장소에는 쓰고, 외부 변경(invalidate) 뒤에는 저장소 값을 읽는다", () => {
  const data = new Map();
  const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  const store = createSettingsStore(() => storage);
  store.write({ size: 22, leading: "normal", dark: false });
  assert.equal(data.get("nova.reader.settings"), '{"size":22,"leading":"normal","dark":false}');
  data.set("nova.reader.settings", '{"size":15,"leading":"tight","dark":true}'); // 다른 탭
  assert.equal(parseSettings(store.read()).size, 22); // 메모리 우선
  store.invalidate();
  assert.equal(parseSettings(store.read()).size, 15);
});
