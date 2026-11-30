"use client";

import { cx } from "@/lib/cx";
import { Icon } from "./icon";

// Figma CommentItem (39:144). type=default/best/author/deleted, mine(내 댓글).
// - best: 좋아요 10 이상 원댓글. author: 관리자 댓글·답글(작가 배지). deleted: '삭제된 댓글입니다'로 자리만 남김.
// - mine: 댓글 아래 오른쪽에 '수정'·'삭제' 텍스트 버튼(시트 없음, 삭제는 화면에서 Dialog로 확인).
// - 사람은 서비스 닉네임으로만 표시한다(실명 금지).
type CommentItemProps = {
  type?: "default" | "best" | "author" | "deleted";
  nickname?: string;
  body?: string;
  date?: string;
  likeCount?: number;
  liked?: boolean;
  edited?: boolean;
  mine?: boolean;
  onLike?: () => void;
  onReply?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const TEXT_BUTTON = cx("nova-meta flex min-h-(--size-hit) min-w-(--size-hit) items-center justify-center text-ink-2", FOCUS);

export function CommentItem({
  type = "default",
  nickname = "닉네임",
  body = "",
  date = "",
  likeCount = 0,
  liked = false,
  edited = false,
  mine = false,
  onLike,
  onReply,
  onEdit,
  onDelete,
}: CommentItemProps) {
  const box = "flex w-full flex-col gap-(--space-xs) rounded-lg px-(--space-md) pt-(--space-md) pb-(--space-sm)";

  if (type === "deleted") {
    return (
      <div className={cx(box, "border border-rule bg-paper")}>
        <p className="nova-body text-ink-2">삭제된 댓글입니다</p>
      </div>
    );
  }

  const badge = type === "best" ? "베스트" : type === "author" ? "작가" : null;

  return (
    <div className={cx(box, "bg-paper-2")}>
      <div className="flex items-center gap-(--space-xs)">
        <p className="nova-label text-ink">{nickname}</p>
        {badge && (
          <span className="rounded-full border border-accent px-(--space-sm) py-(--space-2xs) nova-meta text-accent">
            {badge}
          </span>
        )}
        <p className="nova-meta text-ink-2">{date}</p>
        {edited && <p className="nova-meta text-ink-2">수정됨</p>}
      </div>
      <p className="nova-body whitespace-pre-line text-ink">{body}</p>
      <div className="flex items-center gap-(--space-md)">
        <button
          type="button"
          aria-pressed={liked}
          onClick={onLike}
          className={cx("nova-meta flex min-h-(--size-hit) min-w-(--size-hit) items-center gap-(--space-2xs)", liked ? "text-accent" : "text-ink-2", FOCUS)}
        >
          {/* Figma 하트는 18px, Icon은 20·24만 지원하므로 크기를 덮어쓴다 */}
          <Icon name={liked ? "heart-fill" : "heart"} size={18} />
          좋아요 {likeCount}
        </button>
        <button type="button" onClick={onReply} className={TEXT_BUTTON}>
          답글 달기
        </button>
        {mine && (
          <div className="-mr-(--space-xs) ml-auto flex items-center">
            <button type="button" onClick={onEdit} className={TEXT_BUTTON}>
              수정
            </button>
            <button type="button" onClick={onDelete} className={TEXT_BUTTON}>
              삭제
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
