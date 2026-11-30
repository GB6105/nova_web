import "server-only";
import { REPLY_LOAD_LIMIT, type CommentSort, type FeedRow } from "./comments";
import { createClient } from "./supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

const COLUMNS =
  "id, episode_id, parent_id, nickname, is_admin_reply, state, body, like_count, is_best, is_mine, created_at, edited_at, liked_by_me, reply_count";

// comment_feed 뷰 행(열이 모두 nullable로 생성되므로 기본값을 채운다). 공개 목록은 이 뷰로만 읽는다.
type ViewRow = {
  id: string | null;
  episode_id: string | null;
  parent_id: string | null;
  nickname: string | null;
  is_admin_reply: boolean | null;
  state: string | null;
  body: string | null;
  like_count: number | null;
  is_best: boolean | null;
  is_mine: boolean | null;
  created_at: string | null;
  edited_at: string | null;
  liked_by_me: boolean | null;
  reply_count: number | null;
};

function toRow(r: ViewRow): FeedRow {
  return {
    id: r.id ?? "",
    episode_id: r.episode_id ?? "",
    parent_id: r.parent_id,
    nickname: r.nickname,
    is_admin_reply: r.is_admin_reply ?? false,
    state: r.state ?? "visible",
    body: r.body,
    like_count: r.like_count ?? 0,
    is_best: r.is_best ?? false,
    is_mine: r.is_mine ?? false,
    created_at: r.created_at ?? "",
    edited_at: r.edited_at,
    liked_by_me: r.liked_by_me ?? false,
    reply_count: r.reply_count ?? 0,
  };
}

// 보이는 댓글 수(삭제·숨김 제외, 답글 포함). 하단 바·목록 머리의 숫자와 같은 기준이다.
export async function countVisibleComments(supabase: Client, episodeId: string): Promise<number> {
  const { count, error } = await supabase
    .from("comment_feed")
    .select("id", { count: "exact", head: true })
    .eq("episode_id", episodeId)
    .eq("state", "visible");
  if (error) throw error;
  return count ?? 0;
}

// 원댓글 목록 한 페이지. 좋아요순(좋아요 많은 순, 같으면 먼저 쓴 순) 또는 최신순. limit+1개를 읽어 더 있는지 알린다.
export async function loadTopComments(
  supabase: Client,
  episodeId: string,
  sort: CommentSort,
  limit: number,
  visibleOnly = false,
): Promise<{ rows: FeedRow[]; hasMore: boolean }> {
  let query = supabase.from("comment_feed").select(COLUMNS).eq("episode_id", episodeId).is("parent_id", null);
  if (visibleOnly) query = query.eq("state", "visible");
  query =
    sort === "latest"
      ? query.order("created_at", { ascending: false }).order("id", { ascending: false })
      : query.order("like_count", { ascending: false }).order("created_at", { ascending: true }).order("id", { ascending: true });
  const { data, error } = await query.limit(limit + 1);
  if (error) throw error;
  const rows = data.map(toRow).filter((r) => r.id);
  return { rows: rows.slice(0, limit), hasMore: rows.length > limit };
}

// 답글 화면: 원댓글 하나와 그 답글(쓴 순서). 원댓글이 이 회차의 것이 아니면 null.
export async function loadThread(supabase: Client, episodeId: string, commentId: string) {
  const { data: parentData, error } = await supabase
    .from("comment_feed")
    .select(COLUMNS)
    .eq("episode_id", episodeId)
    .eq("id", commentId)
    .maybeSingle();
  if (error) throw error;
  if (!parentData) return null;
  const target = toRow(parentData);
  if (target.parent_id) return { redirectTo: target.parent_id } as const;
  const { data: replies, error: repliesError } = await supabase
    .from("comment_feed")
    .select(COLUMNS)
    .eq("episode_id", episodeId)
    .eq("parent_id", commentId)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true })
    .limit(REPLY_LOAD_LIMIT);
  if (repliesError) throw repliesError;
  return { parent: target, replies: replies.map(toRow).filter((r) => r.id) } as const;
}

// 회차 끝 미리보기: 보이는 원댓글 중 좋아요가 가장 많은 1개
export async function loadPreviewComment(supabase: Client, episodeId: string) {
  const { rows } = await loadTopComments(supabase, episodeId, "likes", 1, true);
  return { row: rows[0] ?? null };
}
