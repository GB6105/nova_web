import "server-only";
import { notFound } from "next/navigation";
import { createClient } from "./supabase/server";
import { getViewer } from "./viewer";

// 댓글 화면이 공통으로 쓰는 작품·회차·열람자 정보. 없는 작품·회차·형식이 틀린 번호는 404.
// 회차는 공개 조건(공개 시각 지남, 성인 회차 아님)으로 거른다(관리자는 RLS상 초안도 보이므로 한 번 더 거른다).
export async function loadEpisodeContext(slug: string, rawNumber: string) {
  const number = /^\d{1,6}$/.test(rawNumber) && rawNumber === String(Number(rawNumber)) ? Number(rawNumber) : null;
  if (number === null) notFound();

  const supabase = await createClient();
  const [{ data: work, error: workError }, viewer] = await Promise.all([
    supabase.from("works").select("id, slug, title").eq("slug", slug).maybeSingle(),
    getViewer(),
  ]);
  if (workError) throw workError;
  if (!work) notFound();

  const { data: episode, error } = await supabase
    .from("episodes")
    .select("id, number, title, is_prologue")
    .eq("work_id", work.id)
    .eq("number", number)
    .not("publish_at", "is", null)
    .lte("publish_at", new Date().toISOString())
    .eq("is_adult", false)
    .maybeSingle();
  if (error) throw error;
  if (!episode) notFound();

  const isMember = viewer.nickname !== null;
  const viewerKind = isMember ? ("member" as const) : viewer.userId ? ("incomplete" as const) : ("guest" as const);
  return { supabase, work, episode, viewer, isMember, viewerKind };
}
