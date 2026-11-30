import assert from "node:assert/strict";
import { test } from "node:test";
import { computeProgress, mergeProgress, retryDelay, shouldSave, SAVE_INTERVAL_MS } from "../src/lib/reading-progress.ts";

test("진행률: 화면 아래 끝이 본문 시작→끝을 지난 비율", () => {
  const base = { viewportHeight: 800, articleTop: 400, articleHeight: 2000 };
  assert.equal(computeProgress({ ...base, scrollY: 0 }), 0.2); // (0+800-400)/2000
  assert.equal(computeProgress({ ...base, scrollY: 600 }), 0.5);
  assert.equal(computeProgress({ ...base, scrollY: 5000 }), 1);
  assert.equal(computeProgress({ ...base, scrollY: -500 }), 0);
  assert.equal(computeProgress({ ...base, articleHeight: 0, scrollY: 100 }), 0);
});

test("병합: 저장값보다 줄지 않는다", () => {
  assert.equal(mergeProgress(0.8, 0.3), 0.8);
  assert.equal(mergeProgress(0.3, 0.8), 0.8);
  assert.equal(mergeProgress(null, 0.4), 0.4);
  assert.equal(mergeProgress(1, 0), 1);
  assert.equal(mergeProgress(0.5, Number.NaN), 0.5);
});

test("저장 시점: 첫 기록은 바로, 이후는 간격·증가량을 본다", () => {
  const t0 = 1_000_000;
  assert.equal(shouldSave({ lastSaved: null, next: 0, now: t0, lastSavedAt: 0 }), true);
  assert.equal(shouldSave({ lastSaved: 0.3, next: 0.3, now: t0, lastSavedAt: 0 }), false);
  assert.equal(shouldSave({ lastSaved: 0.3, next: 0.31, now: t0 + SAVE_INTERVAL_MS, lastSavedAt: t0 }), false);
  assert.equal(shouldSave({ lastSaved: 0.3, next: 0.5, now: t0 + 1000, lastSavedAt: t0 }), false);
  assert.equal(shouldSave({ lastSaved: 0.3, next: 0.5, now: t0 + SAVE_INTERVAL_MS, lastSavedAt: t0 }), true);
  // 끝까지 읽으면 간격과 무관하게 저장
  assert.equal(shouldSave({ lastSaved: 0.9, next: 1, now: t0 + 10, lastSavedAt: t0 }), true);
  // 탭을 떠날 때(force)는 늘어난 값이면 바로 저장
  assert.equal(shouldSave({ lastSaved: 0.3, next: 0.32, now: t0 + 10, lastSavedAt: t0, force: true }), true);
  assert.equal(shouldSave({ lastSaved: 0.3, next: 0.3, now: t0 + 10, lastSavedAt: t0, force: true }), false);
});

test("재시도 백오프: 4초부터 두 배씩, 60초 상한", () => {
  assert.equal(retryDelay(0), 0);
  assert.equal(retryDelay(1), 4000);
  assert.equal(retryDelay(2), 8000);
  assert.equal(retryDelay(3), 16000);
  assert.equal(retryDelay(5), 60000);
  assert.equal(retryDelay(50), 60000);
});
