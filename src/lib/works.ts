// 탐색 화면(홈·작품 전체·작품 상세)의 순수 함수. @/ 별칭 없이 node:test로 바로 불러올 수 있게 둔다.

export const COVER_BUCKET = "covers";
export const EPISODE_PAGE_SIZE = 20;
const EPISODE_COUNT_MAX = 5000;

// 표지는 Supabase Storage 공개 버킷 covers의 경로(works.cover_path)로 받는다. 경로가 없으면 표지 없는 모양을 쓴다.
export function coverUrl(path: string | null | undefined, baseUrl: string | undefined): string | undefined {
  if (!path || !baseUrl) return undefined;
  const key = path
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/");
  if (!key) return undefined;
  return `${baseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${COVER_BUCKET}/${key}`;
}

type WorkLike = { id: string; created_at: string };
type EpisodeLike = { work_id: string; publish_at: string | null };

// 공개 회차의 publish_at이 가장 최근인 작품이 앞. 공개 회차가 없는 작품은 뒤에서 created_at 최근 순.
export function orderWorks<W extends WorkLike>(works: W[], episodes: EpisodeLike[]): W[] {
  const latest = new Map<string, string>();
  for (const e of episodes) {
    if (!e.publish_at) continue;
    const prev = latest.get(e.work_id);
    if (!prev || e.publish_at > prev) latest.set(e.work_id, e.publish_at);
  }
  return [...works].sort((a, b) => {
    const la = latest.get(a.id);
    const lb = latest.get(b.id);
    if (la && lb) return la < lb ? 1 : la > lb ? -1 : 0;
    if (la) return -1;
    if (lb) return 1;
    return a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0;
  });
}

type StartCandidate = { number: number; is_prologue: boolean };

// 처음 읽기 시작할 회차: 프롤로그, 없으면 번호가 가장 작은 공개 회차.
export function startEpisode<E extends StartCandidate>(episodes: E[]): E | undefined {
  return (
    episodes.find((e) => e.is_prologue) ??
    episodes.reduce<E | undefined>((min, e) => (!min || e.number < min.number ? e : min), undefined)
  );
}

export type EpisodeAccess = "free" | "member" | "read";

// 프롤로그는 free, 나머지는 member(1차는 결제 없음). 읽은 기록이 있는 회원의 회차는 read.
export function episodeAccess(
  episode: { id: string; is_prologue: boolean },
  readIds: ReadonlySet<string>,
): EpisodeAccess {
  if (readIds.has(episode.id)) return "read";
  return episode.is_prologue ? "free" : "member";
}

type ProgressRow = { episode_id: string; progress: number; updated_at: string };

// 가장 최근에 읽은 기록. allowed에 없는 회차(비공개 등)의 기록은 건너뛴다.
export function latestProgress(rows: ProgressRow[], allowed: ReadonlySet<string>): ProgressRow | undefined {
  let best: ProgressRow | undefined;
  for (const row of rows) {
    if (!allowed.has(row.episode_id)) continue;
    if (!best || row.updated_at > best.updated_at) best = row;
  }
  return best;
}

export function progressPercent(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  return Math.min(100, Math.max(0, Math.round(progress * 100)));
}

export type EpisodeOrder = "asc" | "desc";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseOrder(raw: string | string[] | undefined): EpisodeOrder {
  return first(raw) === "desc" ? "desc" : "asc";
}

// 처음 20개. 20 단위의 양의 정수만 받고, 그 밖의 값은 20으로 되돌린다.
export function parseCount(raw: string | string[] | undefined): number {
  const value = first(raw);
  if (!value || !/^\d{1,5}$/.test(value)) return EPISODE_PAGE_SIZE;
  const n = Number(value);
  if (n < EPISODE_PAGE_SIZE) return EPISODE_PAGE_SIZE;
  return Math.min(EPISODE_COUNT_MAX, Math.ceil(n / EPISODE_PAGE_SIZE) * EPISODE_PAGE_SIZE);
}

// 기본값(asc, 20개)은 쿼리에서 뺀다.
export function episodeListQuery(order: EpisodeOrder, count: number): string {
  const params = new URLSearchParams();
  if (order !== "asc") params.set("order", order);
  if (count !== EPISODE_PAGE_SIZE) params.set("count", String(count));
  const query = params.toString();
  return query ? `?${query}` : "";
}

// 카드 보조 줄: '판타지, 41화'
export function workMeta(genres: string[], episodeCount: number): string {
  return [...genres, `${episodeCount}화`].join(", ");
}
