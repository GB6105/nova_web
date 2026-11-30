// 가입 화면(C2 약관 → C3 닉네임 → C4 메일 알림)의 단계 전환·검증 규칙. @/ 별칭 없이 node:test로 불러온다.

export type SignupStep = "terms" | "nickname" | "mail";
const ORDER: SignupStep[] = ["terms", "nickname", "mail"];

export function nextStep(step: SignupStep): SignupStep | null {
  return ORDER[ORDER.indexOf(step) + 1] ?? null;
}

export function prevStep(step: SignupStep): SignupStep | null {
  return ORDER[ORDER.indexOf(step) - 1] ?? null;
}

// 단계 깊이(history에 쌓인 가입 항목 수): terms 0, nickname 1, mail 2. 가입을 마칠 때 첫 항목까지 돌아가는 데 쓴다.
export function stepDepth(step: SignupStep): number {
  return ORDER.indexOf(step);
}

// 앞으로가기·새로 고침 뒤 history 항목으로 단계를 건너뛰지 못하게 한다: 닉네임 단계는 필수 동의가,
// 메일 단계는 필수 동의와 닉네임 확인이 끝나 있어야 들어갈 수 있다.
export function canEnterStep(step: SignupStep, ok: { consents: boolean; nickname: boolean }): boolean {
  if (step === "terms") return true;
  if (step === "nickname") return ok.consents;
  return ok.consents && ok.nickname;
}

export type Consents = { age14: boolean; terms: boolean; privacy: boolean };

// 필수 항목을 모두 체크해야 다음 단계로 간다.
export function allRequiredChecked(c: Consents): boolean {
  return c.age14 && c.terms && c.privacy;
}

// '모두 동의': 모두 체크된 상태에서 누르면 모두 해제, 아니면 모두 체크한다.
export function toggleAll(c: Consents): Consents {
  const value = !allRequiredChecked(c);
  return { age14: value, terms: value, privacy: value };
}

// DB nickname_format_ok와 같은 규칙: 2~12자, 영문·한글 완성형·숫자
export const NICKNAME_PATTERN = /^[A-Za-z0-9가-힣]{2,12}$/;

export type NicknameCode = "ok" | "format" | "banned" | "taken";
export type NicknameCheck =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "done"; code: NicknameCode }
  | { status: "error" };

export const NICKNAME_MESSAGE: Record<Exclude<NicknameCode, "ok">, string> = {
  format: "2~12자의 한글·영문·숫자만 쓸 수 있어요. 공백과 특수문자는 쓸 수 없어요.",
  banned: "사용할 수 없는 단어가 들어 있어요.",
  taken: "이미 쓰고 있는 닉네임이에요.",
};

// 닉네임 단계에서 '다음'으로 갈 수 있는 경우: 비워 둠(랜덤), 사용 가능 확인됨, 또는 확인에 실패(등록할 때 서버가 다시 확인).
export function canLeaveNicknameStep(typed: string, check: NicknameCheck): boolean {
  if (!typed) return true;
  if (check.status === "error") return true;
  return check.status === "done" && check.code === "ok";
}

export function isNicknameUnavailable(message: string): boolean {
  return message.includes("nickname not available");
}

export function signupErrorMessage(message: string): string {
  if (isNicknameUnavailable(message)) return "이미 쓰고 있거나 사용할 수 없는 닉네임이에요. 다른 닉네임을 입력해 주세요.";
  if (message.includes("age 14+")) return "만 14세 이상만 가입할 수 있어요.";
  if (message.includes("terms required")) return "필수 약관에 동의해 주세요.";
  if (message.includes("not signed in")) return "로그인이 풀렸어요. 다시 로그인해 주세요.";
  return "가입을 완료하지 못했어요. 잠시 후 다시 시도해 주세요.";
}

// 가입을 마친 직후 돌아간 화면에 안내(Notice)를 한 번 보이기 위한 sessionStorage 플래그(URL을 더럽히지 않는다).
// 값은 돌아갈 경로(쿼리·해시 제외)와 시각이다. 경로가 맞고 몇 분 안일 때만 보여, 오래 남은 플래그가 엉뚱한 화면에 뜨지 않게 한다.
export const SIGNUP_DONE_KEY = "nova.signup.done";
export const SIGNUP_DONE_TTL_MS = 3 * 60 * 1000;

export function encodeSignupDone(next: string, now: number): string {
  let path = "/";
  // 같은 사이트 경로(/로 시작, //·/\ 제외)만 쓴다. 그 밖의 값은 홈으로 본다.
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return JSON.stringify({ path, at: now });
  try {
    path = new URL(next, "http://nova.invalid").pathname;
  } catch {
    // next가 이상하면 홈으로 본다.
  }
  return JSON.stringify({ path, at: now });
}

export function shouldShowSignupDone(raw: string | null, pathname: string, now: number): boolean {
  if (!raw) return false;
  try {
    const data = JSON.parse(raw) as { path?: unknown; at?: unknown };
    if (typeof data.path !== "string" || typeof data.at !== "number") return false;
    return data.path === pathname && now - data.at >= 0 && now - data.at <= SIGNUP_DONE_TTL_MS;
  } catch {
    return false;
  }
}
