import assert from "node:assert/strict";
import { test } from "node:test";
import { gateStartsOpen, shouldAutoOpenGate } from "../src/lib/gate-state.ts";

test("잠긴 회차는 열린 채로 시작하고, 끝 게이트는 닫힌 채로 시작한다", () => {
  assert.equal(gateStartsOpen("locked"), true);
  assert.equal(gateStartsOpen("prologue-end"), false);
  assert.equal(gateStartsOpen("latest"), false);
});

test("끝 표시가 보이면 한 번만 자동으로 연다", () => {
  for (const context of ["prologue-end", "latest"]) {
    assert.equal(shouldAutoOpenGate({ context, endVisible: true, alreadyOpened: false }), true);
    assert.equal(shouldAutoOpenGate({ context, endVisible: false, alreadyOpened: false }), false);
    assert.equal(shouldAutoOpenGate({ context, endVisible: true, alreadyOpened: true }), false);
  }
  assert.equal(shouldAutoOpenGate({ context: "locked", endVisible: true, alreadyOpened: false }), false);
});
