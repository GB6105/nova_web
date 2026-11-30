import "server-only";
import { createClient } from "./supabase/server";
import { getViewer, type Viewer } from "./viewer";
import {
  coverUrl,
  latestProgress,
  orderWorks,
  startEpisode,
  workMeta,
} from "./works";

// 홈·작품 전체가 함께 쓰는 목록 데이터. works·episodes·author_profile·reading_progress만 읽는다.
export type CatalogWork = {
  id: string;
  slug: string;
  title: string;
  logline: string | null;
  genres: string[];
  coverUrl: string | undefined;
  meta: string;
  // 프롤로그(없으면 첫 공개 회차). 공개 회차가 없으면 undefined.
  startEpisodeNumber: number | undefined;
};

export type Catalog = {
  viewer: Viewer;
  works: CatalogWork[];
  author: { pen_name: string; bio: string } | null;
  // 회원이 이 작품에서 가장 최근에 읽은 회차. 키는 work id.
  resume: Map<string, { episodeNumber: number; isPrologue: boolean; progress: number; updatedAt: string }>;
};

export async function loadCatalog(): Promise<Catalog> {
  const supabase = await createClient();
  const [viewer, worksRes, episodesRes, authorRes] = await Promise.all([
    getViewer(),
    supabase.from("works").select("id, slug, title, logline, genres, cover_path, created_at"),
    // RLS가 독자에게는 공개된 회차만 주지만 관리자는 초안·예약도 보이므로 episode_visible과 같은 조건으로 거른다.
    supabase
      .from("episodes")
      .select("id, work_id, number, title, is_prologue, publish_at")
      .not("publish_at", "is", null)
      .lte("publish_at", new Date().toISOString())
      .eq("is_adult", false),
    supabase.from("author_profile").select("pen_name, bio").maybeSingle(),
  ]);
  if (worksRes.error) throw worksRes.error;
  if (episodesRes.error) throw episodesRes.error;
  if (authorRes.error) throw authorRes.error;

  const episodes = episodesRes.data;
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const byWork = new Map<string, typeof episodes>();
  for (const e of episodes) {
    const list = byWork.get(e.work_id);
    if (list) list.push(e);
    else byWork.set(e.work_id, [e]);
  }

  const works: CatalogWork[] = orderWorks(worksRes.data, episodes).map((w) => {
    const own = byWork.get(w.id) ?? [];
    return {
      id: w.id,
      slug: w.slug,
      title: w.title,
      logline: w.logline,
      genres: w.genres,
      coverUrl: coverUrl(w.cover_path, baseUrl),
      meta: workMeta(w.genres, own.length),
      startEpisodeNumber: startEpisode(own)?.number,
    };
  });

  const resume: Catalog["resume"] = new Map();
  if (viewer.nickname !== null && viewer.userId) {
    const { data: rows, error } = await supabase
      .from("reading_progress")
      .select("episode_id, progress, updated_at")
      .eq("user_id", viewer.userId);
    if (error) throw error;
    const byId = new Map(episodes.map((e) => [e.id, e]));
    for (const [workId, own] of byWork) {
      const best = latestProgress(rows, new Set(own.map((e) => e.id)));
      const ep = best && byId.get(best.episode_id);
      if (best && ep) {
        resume.set(workId, {
          episodeNumber: ep.number,
          isPrologue: ep.is_prologue,
          progress: best.progress,
          updatedAt: best.updated_at,
        });
      }
    }
  }

  return { viewer, works, author: authorRes.data, resume };
}
