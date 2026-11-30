import "server-only";
import { cacheLife } from "next/cache";
import { createPublicClient } from "./supabase/public";

// '/episodes/01'처럼 앞에 0이 붙거나 숫자가 아닌 번호는 같은 회차의 다른 주소가 되므로 허용하지 않는다.
export function parseEpisodeNumber(raw: string): number | null {
  if (!/^\d{1,6}$/.test(raw)) return null;
  const number = Number(raw);
  return raw === String(number) ? number : null;
}

// 메타데이터용 조회. 쿠키를 읽지 않는 익명 클라이언트로 공개 회차의 제목만 읽어 캐시한다(본문은 읽지 않는다).
export async function getEpisodeMeta(slug: string, number: number) {
  "use cache";
  cacheLife("minutes");
  const supabase = createPublicClient();
  const { data: work, error } = await supabase.from("works").select("id, title").eq("slug", slug).maybeSingle();
  if (error) throw error;
  if (!work) return null;
  const { data: episode, error: episodeError } = await supabase
    .from("episodes")
    .select("title, is_prologue")
    .eq("work_id", work.id)
    .eq("number", number)
    .not("publish_at", "is", null)
    .lte("publish_at", new Date().toISOString())
    .eq("is_adult", false)
    .maybeSingle();
  if (episodeError) throw episodeError;
  return episode ? { workTitle: work.title, episodeTitle: episode.title, isPrologue: episode.is_prologue } : null;
}
