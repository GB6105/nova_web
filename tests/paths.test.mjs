// node --test로 실행한다(Node 24는 .ts를 타입만 지우고 바로 불러온다).
import assert from "node:assert/strict";
import { test } from "node:test";
import { policyBackHref, safeNext } from "../src/lib/paths.ts";

test("같은 사이트 경로는 그대로 돌려준다", () => {
  assert.equal(safeNext("/works/a/episodes/1"), "/works/a/episodes/1");
  assert.equal(safeNext("/works/a/episodes/2#episode-end"), "/works/a/episodes/2#episode-end");
  assert.equal(safeNext("/works/a?x=1"), "/works/a?x=1");
  assert.equal(safeNext(["/first", "/second"]), "/first");
});

test("외부 주소와 비정상 값은 fallback으로 바꾼다", () => {
  const cases = [
    undefined,
    null,
    "",
    "works/a",
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/..//evil.com",
    "/.//evil.com",
    "/%2e%2e//evil.com",
    "/./\\evil.com",
    "/\t/evil.com",
    "javascript:alert(1)",
  ];
  for (const value of cases) {
    assert.equal(safeNext(value), "/", `입력: ${JSON.stringify(value)}`);
  }
  assert.equal(safeNext("//evil.com", "/home"), "/home");
});

test("약관 뒤로 가기는 허용 목록의 값만 따른다", () => {
  assert.equal(policyBackHref("mypage"), "/mypage");
  for (const bad of [null, undefined, "", "home", "//evil.example", "https://evil.example", "constructor", "__proto__"]) assert.equal(policyBackHref(bad), "/");
});
