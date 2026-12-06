import "server-only";
import { createClient } from "./supabase/server";
import { getUserId, getViewer, type Viewer } from "./viewer";
import { COMPLETE_PROGRESS, coverUrl, orderWorks, resumeTarget, workMeta, type ResumeTarget } from "./works";

// 홈·작품 전체가 쓰는 목록 데이터. works·episodes·author_profile·reading_progress만 읽는다.
// 회차는 작품마다 개수(count)·시작 회차·최근 공개 시각만 따로 조회한다(행 수 상한과 무관하게 동작).
export type CatalogWork = {
  id: string;
  slug: string;
  title: string;
  logline: string | null;
  genres: string[];
  coverUrl: string | undefined;
  meta: string;
  // 프롤로그(없으면 첫 공개 회차)
  startEpisodeNumber: number;
  startEpisodeIsPrologue: boolean;
};

type Client = Awaited<ReturnType<typeof createClient>>;

// 독자 화면에서 보이는 회차 조건. 관리자는 RLS상 초안·예약 회차도 보이므로 episode_visible과 같은 조건으로 한 번 더 거른다.
function nowIso() {
  return new Date().toISOString();
}

// 공개 회차가 하나도 없는 작품은 목록에서 뺀다.
export async function loadWorks(supabase?: Client): Promise<CatalogWork[]> {
  const client = supabase ?? (await createClient());
  const { data: works, error } = await client
    .from("works")
    .select("id, slug, title, logline, genres, cover_path, created_at");
  if (error) throw error;
  const now = nowIso();

  const details = await Promise.all(
    works.map(async (w) => {
      const [first, latest] = await Promise.all([
        client
          .from("episodes")
          .select("number, is_prologue", { count: "exact" })
          .eq("work_id", w.id)
          .not("publish_at", "is", null)
          .lte("publish_at", now)
          .eq("is_adult", false)
          .order("is_prologue", { ascending: false })
          .order("number", { ascending: true })
          .limit(1),
        client
          .from("episodes")
          .select("publish_at")
          .eq("work_id", w.id)
          .not("publish_at", "is", null)
          .lte("publish_at", now)
          .eq("is_adult", false)
          .order("publish_at", { ascending: false })
          .limit(1),
      ]);
      if (first.error) throw first.error;
      if (latest.error) throw latest.error;
      return { work: w, start: first.data[0], count: first.count ?? 0, latestAt: latest.data[0]?.publish_at ?? null };
    }),
  );

  const visible = details.filter((d) => d.start);
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const byId = new Map(visible.map((d) => [d.work.id, d]));
  const ordered = orderWorks(
    visible.map((d) => d.work),
    visible.map((d) => ({ work_id: d.work.id, publish_at: d.latestAt })),
  );
  return ordered.map((w) => {
    const d = byId.get(w.id)!;
    return {
      id: w.id,
      slug: w.slug,
      title: w.title,
      logline: w.logline,
      genres: w.genres,
      coverUrl: coverUrl(w.cover_path, baseUrl),
      meta: workMeta(w.genres, d.count),
      startEpisodeNumber: d.start.number,
      startEpisodeIsPrologue: d.start.is_prologue,
    };
  });
}

export type HomeData = {
  viewer: Viewer;
  works: CatalogWork[];
  author: { pen_name: string; bio: string } | null;
  // 가장 최근에 읽은 작품(이어보기 카드)과 대표 작품의 이어 읽기 대상. 회원만 값이 있다.
  latestResume: { work: CatalogWork; target: ResumeTarget } | null;
  featuredResume: ResumeTarget | null;
};

// 읽은 기록 조회 상한. 최근 기록부터 이만큼에서 작품별 마지막 기록을 고른다.
const PROGRESS_LIMIT = 200;

export async function loadHomeData(): Promise<HomeData> {
  const supabase = await createClient();
  // 작품·작가 조회는 바로 시작하고, 읽은 기록은 로그인 확인(claims)이 끝나면 프로필 조회와 나란히 보낸다.
  const worksP = loadWorks(supabase);
  // 아래에서 먼저 기다리는 일이 실패해도 이 조회의 거부가 처리되지 않은 채 남지 않게 한다(나중에 await하면 그대로 거부된다).
  worksP.catch(() => {});
  // PostgREST 빌더는 then이 불릴 때 요청을 보내므로 Promise.resolve로 감싸 여기서 바로 시작한다.
  const authorP = Promise.resolve(supabase.from("author_profile").select("pen_name, bio").maybeSingle());
  authorP.catch(() => {});
  const userId = await getUserId();
  const viewerP = getViewer();
  const progressP = userId
    ? supabase
        .from("reading_progress")
        .select("episode_id, progress, updated_at, episodes!inner(work_id, number, is_prologue)")
        .eq("user_id", userId)
        .not("episodes.publish_at", "is", null)
        .lte("episodes.publish_at", nowIso())
        .eq("episodes.is_adult", false)
        .order("updated_at", { ascending: false })
        .limit(PROGRESS_LIMIT)
    : null;

  const [works, authorRes, viewer, progressRes] = await Promise.all([worksP, authorP, viewerP, progressP]);
  if (authorRes.error) throw authorRes.error;
  if (progressRes?.error) throw progressRes.error;

  let latestResume: HomeData["latestResume"] = null;
  let featuredResume: ResumeTarget | null = null;
  if (viewer.nickname !== null && progressRes) {
    const rows = progressRes.data;
    const worksById = new Map(works.map((w) => [w.id, w]));
    // 최근순이므로 작품마다 처음 나오는 행이 마지막으로 읽은 기록이다.
    const lastByWork = new Map<string, (typeof rows)[number]>();
    for (const row of rows) {
      const workId = row.episodes.work_id;
      if (worksById.has(workId) && !lastByWork.has(workId)) lastByWork.set(workId, row);
    }
    const resolve = async (workId: string) => {
      const row = lastByWork.get(workId);
      if (!row) return null;
      let next = null;
      if (row.progress >= COMPLETE_PROGRESS) next = await nextPublicEpisode(supabase, workId, row.episodes.number);
      return resumeTarget(
        { episode_id: row.episode_id, number: row.episodes.number, is_prologue: row.episodes.is_prologue, progress: row.progress },
        next,
      );
    };
    const latestWorkId = rows.find((r) => worksById.has(r.episodes.work_id))?.episodes.work_id;
    const featuredId = works[0]?.id;
    const [latestTarget, featuredTarget] = await Promise.all([
      latestWorkId ? resolve(latestWorkId) : null,
      featuredId ? (featuredId === latestWorkId ? null : resolve(featuredId)) : null,
    ]);
    if (latestWorkId && latestTarget) latestResume = { work: worksById.get(latestWorkId)!, target: latestTarget };
    featuredResume = featuredId === latestWorkId ? latestTarget : featuredTarget;
  }

  return { viewer, works, author: authorRes.data, latestResume, featuredResume };
}

async function nextPublicEpisode(supabase: Client, workId: string, number: number) {
  const { data, error } = await supabase
    .from("episodes")
    .select("id, number, is_prologue")
    .eq("work_id", workId)
    .gt("number", number)
    .not("publish_at", "is", null)
    .lte("publish_at", nowIso())
    .eq("is_adult", false)
    .order("number", { ascending: true })
    .limit(1);
  if (error) throw error;
  return data[0] ?? null;
}
