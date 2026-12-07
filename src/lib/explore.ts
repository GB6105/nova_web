import "server-only";
import { createClient } from "./supabase/server";
import { getUserId, getViewer, type Viewer } from "./viewer";
import { COMPLETE_PROGRESS, coverUrl, resumeTarget, workMeta, type ResumeTarget } from "./works";

// 홈·작품 전체가 쓰는 목록 데이터. 작품 개요(work_catalog)·내 읽기 기록(my_work_progress) 뷰와 author_profile을 읽는다.
// 회차 수·시작 회차·최근 공개 시각과 작품별 마지막 읽은 기록은 뷰가 DB에서 계산한다(공개 조건은 episode_visible).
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

// 공개 회차가 하나도 없는 작품은 뷰에 나오지 않는다. 최근 공개 순으로 정렬된다.
// 뷰의 열은 모두 nullable로 생성되지만 work_catalog는 작품·공개 회차 조인이라 아래 열은 항상 값이 있다.
export async function loadWorks(supabase?: Client): Promise<CatalogWork[]> {
  const client = supabase ?? (await createClient());
  const { data, error } = await client
    .from("work_catalog")
    .select("id, slug, title, logline, genres, cover_path, published_count, start_episode_number, start_episode_is_prologue")
    .order("last_published_at", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id");
  if (error) throw error;
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return data.map((w) => ({
    id: w.id!,
    slug: w.slug!,
    title: w.title!,
    logline: w.logline,
    genres: w.genres ?? [],
    coverUrl: coverUrl(w.cover_path, baseUrl),
    meta: workMeta(w.genres ?? [], w.published_count ?? 0),
    startEpisodeNumber: w.start_episode_number!,
    startEpisodeIsPrologue: w.start_episode_is_prologue!,
  }));
}

export type HomeData = {
  viewer: Viewer;
  works: CatalogWork[];
  author: { pen_name: string; bio: string } | null;
  // 가장 최근에 읽은 작품(이어보기 카드)과 대표 작품의 이어 읽기 대상. 회원만 값이 있다.
  latestResume: { work: CatalogWork; target: ResumeTarget } | null;
  featuredResume: ResumeTarget | null;
};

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
  // 작품마다 마지막으로 읽은 기록 1행(회원 전용 뷰). 비회원은 권한 오류가 나므로 로그인한 경우에만 조회한다.
  const progressP = userId
    ? supabase
        .from("my_work_progress")
        .select("work_id, episode_id, episode_number, is_prologue, progress, updated_at")
        .order("updated_at", { ascending: false })
    : null;

  const [works, authorRes, viewer, progressRes] = await Promise.all([worksP, authorP, viewerP, progressP]);
  if (authorRes.error) throw authorRes.error;
  // 읽은 기록을 못 읽어도 홈은 보여 준다. 이어 읽기만 빼고 원인은 서버 로그에 남긴다.
  if (progressRes?.error) console.error("home progress query failed:", progressRes.error);
  const progressRows = progressRes && !progressRes.error ? progressRes.data : null;

  let latestResume: HomeData["latestResume"] = null;
  let featuredResume: ResumeTarget | null = null;
  if (viewer.nickname !== null && progressRows) {
    // 최근순이므로 공개 목록에 있는 첫 행이 가장 최근에 읽은 작품이다.
    const worksById = new Map(works.map((w) => [w.id, w]));
    const rows = progressRows.filter((r) => r.work_id !== null && worksById.has(r.work_id));
    const resolve = async (workId: string) => {
      const row = rows.find((r) => r.work_id === workId);
      if (!row) return null;
      const number = row.episode_number!;
      const progress = row.progress!;
      let next = null;
      if (progress >= COMPLETE_PROGRESS) next = await nextPublicEpisode(supabase, workId, number);
      return resumeTarget({ episode_id: row.episode_id!, number, is_prologue: row.is_prologue!, progress }, next);
    };
    const latestWorkId = rows[0]?.work_id ?? undefined;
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
