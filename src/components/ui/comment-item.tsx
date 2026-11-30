import { cx } from "@/lib/cx";
import { Icon } from "./icon";
import { Tag } from "./tag";

// Figma CommentItem (39:144). default/best/author/deleted, mine(내 댓글).
// 상태는 comment_feed 뷰와 맞춘다: state(visible/deleted/hidden), is_best, is_admin_reply, is_mine, edited_at.
// - best(좋아요 10 이상 원댓글)와 author(관리자 댓글·답글, 작가 배지)는 서로 독립이라 함께 붙을 수 있다.
// - deleted는 '삭제된 댓글입니다', hidden(관리자 숨김)은 '숨겨진 댓글입니다'로 자리만 남긴다.
// - mine: 댓글 아래 오른쪽에 '수정'·'삭제' 텍스트 버튼(시트 없음, 삭제는 화면에서 Dialog로 확인).
// - 사람은 서비스 닉네임으로만 표시한다(실명 금지). 수정된 댓글은 '수정됨'(decisions.md 댓글).
// 핸들러를 넘기려면 부르는 쪽이 클라이언트 컴포넌트여야 한다.
type VisibleComment = {
  state?: "visible";
  nickname: string;
  body: string;
  date: string;
  // <time dateTime>에 넣을 ISO 시각(comment_feed.created_at)
  dateTime: string;
  best?: boolean;
  author?: boolean;
  likeCount?: number;
  liked?: boolean;
  edited?: boolean;
  mine?: boolean;
  // 달린 답글 수. 0이면 '답글 달기', 1 이상이면 '답글 N개'(눌러서 답글 화면으로 간다).
  replyCount?: number;
  // 답글 버튼을 숨긴다(원댓글만 답글을 받는 구조에서 쓰지 않는 경우).
  hideReply?: boolean;
  likeBusy?: boolean;
  onLike?: () => void;
  onReply?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

type RemovedComment = { state: "deleted" | "hidden" };
type CommentItemProps = VisibleComment | RemovedComment;

// state가 선택 속성이라 판별 유니온이 자동으로 좁혀지지 않으므로 타입 가드로 나눈다.
function isRemoved(props: CommentItemProps): props is RemovedComment {
  return props.state === "deleted" || props.state === "hidden";
}

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const TEXT_BUTTON = cx("nova-meta flex min-h-(--size-hit) min-w-(--size-hit) items-center justify-center text-ink-2", FOCUS);
const BOX = "flex w-full flex-col gap-(--space-xs) rounded-lg px-(--space-md) pt-(--space-md) pb-(--space-sm)";

export function CommentItem(props: CommentItemProps) {
  if (isRemoved(props)) {
    return (
      <div className={cx(BOX, "border border-rule bg-paper")}>
        <p className="nova-body text-ink-2">{props.state === "deleted" ? "삭제된 댓글입니다" : "숨겨진 댓글입니다"}</p>
      </div>
    );
  }

  const {
    nickname,
    body,
    date,
    dateTime,
    best = false,
    author = false,
    likeCount = 0,
    liked = false,
    edited = false,
    mine = false,
    replyCount = 0,
    hideReply = false,
    likeBusy = false,
    onLike,
    onReply,
    onEdit,
    onDelete,
  } = props;

  return (
    <div className={cx(BOX, "bg-paper-2")}>
      <div className="flex flex-wrap items-center gap-(--space-xs)">
        <p className="nova-label text-ink">{nickname}</p>
        {author && <Tag style="outline">작가</Tag>}
        {best && <Tag style="outline">베스트</Tag>}
        <time dateTime={dateTime} className="nova-meta text-ink-2">
          {date}
        </time>
        {edited && <p className="nova-meta text-ink-2">수정됨</p>}
      </div>
      <p className="nova-body whitespace-pre-line text-ink">{body}</p>
      <div className="flex items-center gap-(--space-md)">
        <button
          type="button"
          aria-pressed={liked}
          aria-disabled={likeBusy || undefined}
          onClick={onLike}
          className={cx(
            "nova-meta flex min-h-(--size-hit) min-w-(--size-hit) items-center gap-(--space-2xs)",
            liked ? "text-accent" : "text-ink-2",
            FOCUS,
          )}
        >
          <Icon name={liked ? "heart-fill" : "heart"} size={18} />
          좋아요 {likeCount}
        </button>
        {!hideReply && (
          <button type="button" onClick={onReply} className={TEXT_BUTTON}>
            {replyCount > 0 ? `답글 ${replyCount}개` : "답글 달기"}
          </button>
        )}
        {mine && (
          <div className="-mr-(--space-xs) ml-auto flex items-center">
            <button type="button" onClick={onEdit} data-comment-action="edit" className={TEXT_BUTTON}>
              수정
            </button>
            <button type="button" onClick={onDelete} data-comment-action="delete" className={TEXT_BUTTON}>
              삭제
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
