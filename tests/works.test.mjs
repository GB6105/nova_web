// node --test로 실행한다(Node는 .ts를 타입만 지우고 바로 불러온다).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  coverUrl,
  episodeAccess,
  episodeListQuery,
  latestProgress,
  orderWorks,
  parseCount,
  parseOrder,
  progressPercent,
  startEpisode,
  workMeta,
} from "../src/lib/works.ts";

test("표지 주소: covers 공개 버킷 경로를 만든다", () => {
  const base = "http://127.0.0.1:54321";
  assert.equal(coverUrl("a/b c.png", base), `${base}/storage/v1/object/public/covers/a/b%20c.png`);
  assert.equal(coverUrl("x.png", `${base}/`), `${base}/storage/v1/object/public/covers/x.png`);
  assert.equal(coverUrl(null, base), undefined);
  assert.equal(coverUrl("", base), undefined);
  assert.equal(coverUrl("x.png", undefined), undefined);
});

test("대표 작품: 공개 회차 publish_at이 최근인 작품이 앞, 회차 없는 작품은 created_at 순으로 뒤", () => {
  const works = [
    { id: "a", created_at: "2026-01-01" },
    { id: "b", created_at: "2026-02-01" },
    { id: "c", created_at: "2026-03-01" },
    { id: "d", created_at: "2026-04-01" },
  ];
  const episodes = [
    { work_id: "a", publish_at: "2026-11-10" },
    { work_id: "a", publish_at: "2026-11-01" },
    { work_id: "b", publish_at: "2026-11-05" },
    { work_id: "c", publish_at: null },
  ];
  assert.deepEqual(
    orderWorks(works, episodes).map((w) => w.id),
    ["a", "b", "d", "c"],
  );
  assert.deepEqual(orderWorks([], []), []);
});

test("시작 회차: 프롤로그, 없으면 가장 작은 번호", () => {
  assert.equal(startEpisode([{ number: 2, is_prologue: false }, { number: 0, is_prologue: true }])?.number, 0);
  assert.equal(startEpisode([{ number: 3, is_prologue: false }, { number: 2, is_prologue: false }])?.number, 2);
  assert.equal(startEpisode([]), undefined);
});

test("회차 access: 읽음 > 프롤로그 free > 나머지 member", () => {
  const read = new Set(["r"]);
  assert.equal(episodeAccess({ id: "p", is_prologue: true }, read), "free");
  assert.equal(episodeAccess({ id: "e", is_prologue: false }, read), "member");
  assert.equal(episodeAccess({ id: "r", is_prologue: false }, read), "read");
  assert.equal(episodeAccess({ id: "r", is_prologue: true }, read), "read");
});

test("가장 최근 읽은 기록: 허용된 회차만 본다", () => {
  const rows = [
    { episode_id: "a", progress: 0.2, updated_at: "2026-11-01T00:00:00Z" },
    { episode_id: "b", progress: 0.5, updated_at: "2026-11-03T00:00:00Z" },
    { episode_id: "x", progress: 1, updated_at: "2026-11-09T00:00:00Z" },
  ];
  assert.equal(latestProgress(rows, new Set(["a", "b"]))?.episode_id, "b");
  assert.equal(latestProgress(rows, new Set()), undefined);
  assert.equal(progressPercent(0.456), 46);
  assert.equal(progressPercent(2), 100);
  assert.equal(progressPercent(Number.NaN), 0);
});

test("회차 목록 쿼리: 순서와 개수를 검증하고 기본값은 뺀다", () => {
  assert.equal(parseOrder("desc"), "desc");
  assert.equal(parseOrder("x"), "asc");
  assert.equal(parseOrder(undefined), "asc");
  assert.equal(parseCount(undefined), 20);
  assert.equal(parseCount("40"), 40);
  assert.equal(parseCount("45"), 60);
  assert.equal(parseCount("-1"), 20);
  assert.equal(parseCount("abc"), 20);
  assert.equal(parseCount("0"), 20);
  assert.equal(episodeListQuery("asc", 20), "");
  assert.equal(episodeListQuery("desc", 40), "?order=desc&count=40");
  assert.equal(episodeListQuery("asc", 40), "?count=40");
});

test("카드 보조 줄", () => {
  assert.equal(workMeta(["판타지", "마법"], 41), "판타지, 마법, 41화");
  assert.equal(workMeta([], 0), "0화");
});
