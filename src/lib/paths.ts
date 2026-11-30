// 경로 생성과 로그인·가입 후 복귀 경로(next) 검증

export const EPISODE_END_ID = "episode-end";

export function workPath(slug: string) {
  return `/works/${encodeURIComponent(slug)}`;
}

export function episodePath(slug: string, number: number) {
  return `${workPath(slug)}/episodes/${number}`;
}

export function onboardingPath(next: string) {
  return `/onboarding?next=${encodeURIComponent(next)}`;
}

const PROBE_ORIGIN = "http://nova.invalid";

// '/'로 시작하지만 '//'·'/\'로 시작하지 않는 값. 브라우저는 '//host'를 다른 호스트로 해석한다.
function isSameSitePath(value: string) {
  return value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\");
}

// 외부 주소로 튕기는 open redirect를 막기 위해 같은 사이트의 상대 경로만 허용한다.
export function safeNext(raw: string | string[] | null | undefined, fallback = "/"): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !isSameSitePath(value)) return fallback;
  try {
    const url = new URL(value, PROBE_ORIGIN);
    if (url.origin !== PROBE_ORIGIN) return fallback;
    const path = `${url.pathname}${url.search}${url.hash}`;
    // 정규화(점 세그먼트 제거, '\' → '/') 뒤에 '//'가 생길 수 있다. 예: '/..//evil.com' → '//evil.com'
    return isSameSitePath(path) ? path : fallback;
  } catch {
    return fallback;
  }
}
