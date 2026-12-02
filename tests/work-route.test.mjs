import assert from "node:assert/strict";
import { test } from "node:test";
import { parseWorkRoute } from "../src/lib/work-route.ts";

test("작품·회차·댓글 주소를 해석한다", () => {
  assert.deepEqual(parseWorkRoute("/works/abc"), { slug: "abc", number: null, invalid: false });
  assert.deepEqual(parseWorkRoute("/works/abc/episodes/3"), { slug: "abc", number: 3, invalid: false });
  assert.deepEqual(parseWorkRoute("/works/abc/episodes/3/comments"), { slug: "abc", number: 3, invalid: false });
  assert.deepEqual(
    parseWorkRoute("/works/abc/episodes/3/comments/0b0a0d3e-1111-4222-8333-444455556666"),
    { slug: "abc", number: 3, invalid: false, commentId: "0b0a0d3e-1111-4222-8333-444455556666" },
  );
  assert.deepEqual(parseWorkRoute("/works/%ED%95%9C/episodes/1"), { slug: "한", number: 1, invalid: false });
});

test("번호·댓글 id·인코딩 형식이 틀리면 invalid", () => {
  assert.equal(parseWorkRoute("/works/abc/episodes/01").invalid, true);
  assert.equal(parseWorkRoute("/works/abc/episodes/x").invalid, true);
  assert.equal(parseWorkRoute("/works/abc/episodes/3/comments/not-a-uuid").invalid, true);
  assert.equal(parseWorkRoute("/works/%E0%A4%A").invalid, true);
});

test("작품 화면이 아닌 주소는 null", () => {
  assert.equal(parseWorkRoute("/"), null);
  assert.equal(parseWorkRoute("/works"), null);
  assert.equal(parseWorkRoute("/mypage"), null);
  assert.equal(parseWorkRoute("/works/abc/episodes"), null);
  assert.equal(parseWorkRoute("/works/abc/other"), null);
  assert.equal(parseWorkRoute("/works/abc/episodes/3/comments/x/y"), null);
});
