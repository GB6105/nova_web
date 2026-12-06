// 화면 이동 뒤 한 번만 보이는 안내(닉네임을 바꿨어요, 탈퇴했어요 등). sessionStorage 플래그로 URL을 더럽히지 않고 전한다.
// 값은 안내 문구·보일 경로(쿼리·해시 제외)·시각이다. 경로가 맞고 몇 분 안일 때만 보인다. @/ 별칭 없이 node:test로 불러온다.
export const FLASH_KEY = "nova.flash";
export const FLASH_TTL_MS = 3 * 60 * 1000;

export function encodeFlash(text: string, path: string, now: number): string {
  return JSON.stringify({ text, path, at: now });
}

export function readFlash(raw: string | null, pathname: string, now: number): string | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as { text?: unknown; path?: unknown; at?: unknown };
    if (typeof data.text !== "string" || typeof data.path !== "string" || typeof data.at !== "number") return null;
    if (data.path !== pathname || now - data.at < 0 || now - data.at > FLASH_TTL_MS) return null;
    return data.text;
  } catch {
    return null;
  }
}
