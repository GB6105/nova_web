// 열람 게이트(가입 안내) 열림 조건. @/ 별칭 없이 node:test로 불러온다.

export type GateContext = "prologue-end" | "latest" | "locked";

// 잠긴 회차에 바로 들어오면 열린 상태로 시작한다. 끝 게이트는 화면에 끝 표시가 들어올 때 열린다.
export function gateStartsOpen(context: GateContext): boolean {
  return context === "locked";
}

// 끝 표시가 화면에 들어오면 한 번만 자동으로 연다(닫은 뒤 다시 스크롤해도 다시 열지 않는다).
export function shouldAutoOpenGate(params: {
  context: GateContext;
  endVisible: boolean;
  alreadyOpened: boolean;
}): boolean {
  return params.context !== "locked" && params.endVisible && !params.alreadyOpened;
}

// 하단 바의 다음화(›)나 댓글 좋아요 등 게이트가 필요한 동작이 회차 끝 게이트(ReaderGate)를 열 때 보내는 이벤트.
export const OPEN_GATE_EVENT = "nova:open-gate";
