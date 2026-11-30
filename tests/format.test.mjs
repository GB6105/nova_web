import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDate } from "../src/lib/format.ts";

const now = new Date("2026-11-30T03:00:00Z");

test("올해 날짜는 연도 없이 'M월 D일'", () => {
  assert.equal(formatDate("2026-11-04T00:00:00Z", now), "11월 4일");
  assert.equal(formatDate("2026-01-09T00:00:00Z", now), "1월 9일");
});

test("다른 해는 연도를 붙인다", () => {
  assert.equal(formatDate("2025-11-04T00:00:00Z", now), "2025년 11월 4일");
});

test("Asia/Seoul 기준으로 날짜가 바뀐다", () => {
  // UTC 12-31 15:00 = KST 1-1 00:00
  assert.equal(formatDate("2026-12-31T15:00:00Z", new Date("2027-06-01T00:00:00Z")), "1월 1일");
  assert.equal(formatDate("2026-12-31T15:00:00Z", now), "2027년 1월 1일");
  // 올해 판정도 KST: UTC 2026-12-31 16:00 은 KST 2027년
  assert.equal(formatDate("2027-03-01T00:00:00Z", new Date("2026-12-31T16:00:00Z")), "3월 1일");
});

test("값이 없으면 빈 문자열", () => {
  assert.equal(formatDate(null, now), "");
});
