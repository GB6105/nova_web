"use client";

import { Icon } from "@/components/ui/icon";
import { NAV_BUTTON_CLASS } from "@/components/ui/reader-nav-bar";
import { OPEN_GATE_EVENT } from "@/components/reader-gate";

// 하단 바의 다음화(›): 비회원이 프롤로그에서 누르면 이동 대신 게이트를 연다.
export function GateNextButton() {
  return (
    <button
      type="button"
      aria-label="다음화"
      aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new Event(OPEN_GATE_EVENT))}
      className={`${NAV_BUTTON_CLASS} text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
    >
      <Icon name="chevron-right" />
    </button>
  );
}
