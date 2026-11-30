import { EPISODE_END_ID, episodePath } from "./paths";
import type { Viewer } from "./viewer";

export type EpisodeSummary = {
  id: string;
  number: number;
  title: string;
  is_prologue: boolean;
};

export type GateReason = "login" | "onboarding";

// 회차 끝 UI 3상태: 다음화 / 피드백 / 게이트
export type EndState =
  | { kind: "next"; href: string; title: string }
  | { kind: "feedback" }
  | { kind: "gate"; reason: GateReason; next: string; context: "prologue-end" | "latest" };

export function gateReason(viewer: Viewer): GateReason {
  return viewer.userId ? "onboarding" : "login";
}

export function resolveEndState(params: {
  viewer: Viewer;
  slug: string;
  current: EpisodeSummary;
  next: EpisodeSummary | null; // 같은 작품에서 바로 다음 공개 회차
}): EndState {
  const { viewer, slug, current, next } = params;
  const isMember = viewer.nickname !== null;

  if (next) {
    const href = episodePath(slug, next.number);
    if (isMember || next.is_prologue) return { kind: "next", href, title: next.title };
    // 비회원 게이트는 프롤로그 끝(D01). 가입을 마치면 다음 회차로 바로 이동한다.
    return { kind: "gate", reason: gateReason(viewer), next: href, context: "prologue-end" };
  }

  // 최신 공개 회차: 회원은 '다음화' 대신 피드백 입력(D15), 비회원은 게이트
  if (isMember) return { kind: "feedback" };
  return {
    kind: "gate",
    reason: gateReason(viewer),
    next: `${episodePath(slug, current.number)}#${EPISODE_END_ID}`,
    context: "latest",
  };
}
