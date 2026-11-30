// 댓글·평점·피드백의 표시 규칙과 오류 문구. @/ 별칭 없이 node:test로 불러온다.

export const COMMENT_MAX = 1000; // comments.body check(1~1000자)
export const FEEDBACK_MAX = 2000; // feedbacks.body check(1~2000자)
export const BEST_LIKES = 10; // 좋아요 10개 이상 원댓글이 베스트(DB comment_feed.is_best와 같음)
export const REPLY_LOAD_LIMIT = 500; // 원댓글 하나의 답글을 한 번에 읽는 행 수 상한

// comment_feed 뷰의 한 행. state: visible / deleted(소프트 삭제) / hidden(관리자 숨김)
export type FeedRow = {
  id: string;
  episode_id: string;
  parent_id: string | null;
  nickname: string | null;
  is_admin_reply: boolean;
  state: string;
  body: string | null;
  like_count: number;
  is_best: boolean;
  is_mine: boolean;
  created_at: string;
  edited_at: string | null;
  // 서버 뷰가 계산한 값: 내가 좋아요를 눌렀는지(비회원은 false)와 원댓글의 답글 수(삭제·숨김 답글 포함, 답글 행은 0)
  liked_by_me: boolean;
  reply_count: number;
};

export type CommentSort = "likes" | "latest";

export function parseSort(raw: string | string[] | undefined): CommentSort {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value === "latest" ? "latest" : "likes";
}

export const SORT_LABEL: Record<CommentSort, string> = { likes: "좋아요순", latest: "최신순" };

export const COMMENT_PAGE_SIZE = 20; // 목록은 20개씩 읽고 '댓글 더 보기'로 20개씩 늘린다
// PostgREST max_rows(1000)보다 작게 둔다(limit+1개를 읽으므로). 이 값에 닿으면 '더 보기'는 더 늘지 않고 안내만 보인다.
export const COMMENT_COUNT_MAX = 980;

// ?count= 값: 20 단위의 양의 정수만 받고, 그 밖의 값은 20으로 되돌린다.
export function parseCommentCount(raw: string | string[] | undefined): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !/^\d{1,5}$/.test(value)) return COMMENT_PAGE_SIZE;
  const n = Number(value);
  if (n < COMMENT_PAGE_SIZE) return COMMENT_PAGE_SIZE;
  return Math.min(COMMENT_COUNT_MAX, Math.ceil(n / COMMENT_PAGE_SIZE) * COMMENT_PAGE_SIZE);
}

// 기본값(좋아요순, 20개)은 쿼리에서 뺀다.
export function commentListQuery(sort: CommentSort, count: number): string {
  const params = new URLSearchParams();
  if (sort !== "likes") params.set("sort", sort);
  if (count !== COMMENT_PAGE_SIZE) params.set("count", String(count));
  const query = params.toString();
  return query ? `?${query}` : "";
}

// 답글 입력창의 초안에 '@닉네임 '을 반영한다(초안은 지우지 않는다).
// - nickname이 null(원댓글에 답함)이면 초안을 그대로 둔다.
// - 초안이 이미 '@누구 '로 시작하면 그 멘션만 바꾸고, 같은 멘션이면 그대로 둔다.
// - 그 밖에는 초안 앞에 '@닉네임 '을 붙인다.
export function applyReplyMention(draft: string, nickname: string | null): string {
  if (!nickname) return draft;
  const mention = replyPrefix(nickname);
  if (draft.startsWith(mention)) return draft;
  const existing = /^@\S+\s/.exec(draft);
  return existing ? mention + draft.slice(existing[0].length) : mention + draft;
}

// 답글에 답할 때는 같은 원댓글 아래에 '@닉네임 '으로 단다(답글은 1단계만).
export function replyPrefix(nickname: string | null): string {
  return nickname ? `@${nickname} ` : "";
}

export function canSubmitText(text: string, max: number): boolean {
  const trimmed = text.trim();
  return trimmed.length > 0 && trimmed.length <= max;
}

// 평균은 평가가 10개 이상일 때만 보인다(DB 뷰가 그보다 적으면 null을 준다).
export function shouldShowRatingAverage(avg: number | null | undefined): avg is number {
  return typeof avg === "number" && Number.isFinite(avg);
}

export function formatRatingAverage(avg: number): string {
  return avg.toFixed(1);
}

// DB가 돌려주는 사유를 안내 문구로 바꾼다(트리거·제약의 메시지 기준).
// 수정하려는 댓글이 0행으로 갱신된 경우(RLS가 막는 숨김·삭제 처리된 댓글 등: 오류 없이 0행만 갱신된다)의 안내
export const COMMENT_GONE_MESSAGE = "이 댓글은 지금 수정할 수 없어요.";

export function commentErrorMessage(message: string, code?: string): string {
  if (message.includes("banned word")) return "사용할 수 없는 단어가 들어 있어요.";
  if (message.includes("replies are one level only")) return "답글에는 답글을 달 수 없어요. 원댓글 아래에 '@닉네임'으로 남겨 주세요.";
  if (message.includes("deleted comment cannot be edited")) return "삭제된 댓글은 고칠 수 없어요.";
  if (message.includes("cannot like a deleted comment")) return "삭제된 댓글에는 좋아요를 누를 수 없어요.";
  if (code === "23514" || message.includes("check constraint")) return `댓글은 1자 이상 ${COMMENT_MAX}자 이하로 써 주세요.`;
  if (code === "42501" || message.includes("row-level security")) return "지금은 댓글을 남길 수 없어요. 가입을 마친 회원만 쓸 수 있어요.";
  return "처리하지 못했어요. 잠시 후 다시 시도해 주세요.";
}

export function feedbackErrorMessage(message: string): string {
  if (message.includes("too fast")) return "잠시 후(10초) 다시 보내 주세요.";
  if (message.includes("feedback is closed")) return "다음 화가 공개되어 이 회차의 의견은 마감되었어요.";
  if (message.includes("banned word")) return "사용할 수 없는 단어가 들어 있어요.";
  return "보내지 못했어요. 잠시 후 다시 시도해 주세요.";
}

export function ratingErrorMessage(message: string, code?: string): string {
  if (code === "23505" || message.includes("duplicate key")) return "이미 평가한 회차예요. 평점은 바꿀 수 없어요.";
  if (code === "42501" || message.includes("row-level security")) return "가입을 마친 회원만 평가할 수 있어요.";
  return "평점을 남기지 못했어요. 잠시 후 다시 시도해 주세요.";
}

// 회차 끝 화면에서 무엇을 보일지. 평점·댓글 쓰기는 가입을 마친 회원만, 피드백은 최신 회차에서만.
export type EndExtras = { rating: boolean; feedback: boolean; commentsPreview: boolean; commentsWritable: boolean };

export function endExtras(params: { isMember: boolean; isLatest: boolean }): EndExtras {
  const { isMember, isLatest } = params;
  return { rating: isMember, feedback: isMember && isLatest, commentsPreview: true, commentsWritable: isMember };
}

// 비회원·가입 미완료 회원은 프롤로그가 아닌 회차의 댓글을 보지 않는다(잠긴 회차의 줄거리 노출을 피한다).
export function canReadComments(params: { isMember: boolean; isPrologue: boolean }): boolean {
  return params.isMember || params.isPrologue;
}
