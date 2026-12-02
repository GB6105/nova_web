// 작품·회차 주소를 프록시에서 미리 거르기 위한 경로 해석(순수 함수).
// '/works/<slug>', '/works/<slug>/episodes/<번호>', 그 아래 '/comments', '/comments/<댓글 id>'만 해석하고 나머지는 null.
// 번호·댓글 id 형식이 틀린 주소는 DB를 보지 않고도 없는 주소이므로 invalid로 알린다.
export type WorkRoute = { slug: string; number: number | null; invalid: boolean; commentId?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseWorkRoute(pathname: string): WorkRoute | null {
  const parts = pathname.split("/").filter((part, i) => i > 0 || part !== "");
  if (parts[0] !== "works" || parts.length < 2) return null;
  let slug: string;
  try {
    slug = decodeURIComponent(parts[1]);
  } catch {
    return { slug: "", number: null, invalid: true };
  }
  if (parts.length === 2) return { slug, number: null, invalid: false };
  if (parts[2] !== "episodes" || parts.length < 4) return null;

  const raw = parts[3];
  const number = /^\d{1,6}$/.test(raw) && raw === String(Number(raw)) ? Number(raw) : null;
  if (number === null) return { slug, number: null, invalid: true };
  if (parts.length === 4) return { slug, number, invalid: false };
  if (parts[4] !== "comments" || parts.length > 6) return null;
  if (parts.length === 6 && !UUID.test(parts[5])) return { slug, number, invalid: true };
  return { slug, number, invalid: false, ...(parts.length === 6 ? { commentId: parts[5] } : {}) };
}
