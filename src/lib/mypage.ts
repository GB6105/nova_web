// 마이페이지(닉네임 변경·메일 수신·탈퇴)의 표시 규칙과 오류 문구. @/ 별칭 없이 node:test로 불러온다.

export const NICKNAME_COOLDOWN_DAYS = 7; // DB change_nickname의 7일 제한과 같다

const DAY_MS = 24 * 60 * 60 * 1000;

// 마지막 변경 시각(profiles.nickname_changed_at)으로 지금 바꿀 수 있는지와 다음 변경 가능 시각을 구한다.
export function nicknameCooldown(changedAt: string | null, now: Date): { canChange: boolean; nextAt: Date | null } {
  if (!changedAt) return { canChange: true, nextAt: null };
  const next = new Date(new Date(changedAt).getTime() + NICKNAME_COOLDOWN_DAYS * DAY_MS);
  if (Number.isNaN(next.getTime()) || next.getTime() <= now.getTime()) return { canChange: true, nextAt: null };
  return { canChange: false, nextAt: next };
}

const kstDate = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric" });

// '2026년 12월 8일'(Asia/Seoul)
export function formatLongDate(date: Date): string {
  return kstDate.format(date);
}

export function formatChangeTime(date: Date): string {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).format(date);
}

export function marketingStateLabel(agreed: boolean): string {
  return agreed ? "켜짐" : "꺼짐";
}

// change_nickname RPC가 돌려주는 메시지를 안내 문구로 바꾼다.
export function nicknameChangeErrorMessage(message: string): string {
  if (message.includes("once a week")) return "닉네임은 일주일에 한 번만 바꿀 수 있어요.";
  if (message.includes("nickname not available")) return "사용할 수 없거나 이미 쓰고 있는 닉네임이에요. 다른 닉네임을 입력해 주세요.";
  if (message.includes("not a member")) return "가입을 마친 회원만 바꿀 수 있어요.";
  return "닉네임을 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.";
}

export function marketingErrorMessage(message: string): string {
  if (message.includes("not signed in")) return "로그인이 풀렸어요. 다시 로그인해 주세요.";
  if (message.includes("not a member")) return "가입을 마친 회원만 바꿀 수 있어요.";
  return "설정을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
}

// 탈퇴 Edge Function(withdraw) 응답: 200 {ok}, 401, 403 mfa_required, 409 last_admin, 410 already_withdrawn, 500 auth_unavailable 등.
export type WithdrawOutcome =
  | { kind: "done" }
  | { kind: "already" } // 이미 탈퇴한 계정: 세션만 정리하고 안내
  | { kind: "error"; message: string };

export function interpretWithdrawResponse(status: number, code: string | null): WithdrawOutcome {
  if (status === 200) return { kind: "done" };
  if (status === 410) return { kind: "already" };
  if (status === 401) return { kind: "error", message: "로그인이 풀렸어요. 다시 로그인한 뒤 탈퇴해 주세요." };
  if (status === 403 && code === "mfa_required") {
    return { kind: "error", message: "관리자 계정은 2단계 인증(MFA)을 마친 상태에서만 탈퇴할 수 있어요." };
  }
  if (status === 409 && code === "last_admin") {
    return { kind: "error", message: "마지막 관리자는 탈퇴할 수 없어요. 다른 관리자를 추가한 뒤 다시 시도해 주세요." };
  }
  return { kind: "error", message: "지금은 탈퇴를 처리하지 못했어요. 잠시 후 다시 시도해 주세요." };
}
