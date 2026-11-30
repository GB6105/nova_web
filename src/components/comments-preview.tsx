import Link from "next/link";
import { CommentCard, type CommentViewer } from "@/components/comment-card";
import { buttonClassName } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import type { FeedRow } from "@/lib/comments";

// 회차 끝 댓글 미리보기(Figma B4·D2): '댓글 N · 모두 보기'와 좋아요가 가장 많은 댓글 1개. 쓰기는 댓글 화면에서 한다.
// 비회원의 좋아요·답글은 회차 끝 게이트를 연다(loginVia="gate").
export function CommentsPreview({
  comment,
  viewer,
  count,
  base,
  next,
}: {
  comment: FeedRow | null;
  viewer: CommentViewer;
  count: number;
  base: string;
  next: string;
}) {
  const listHref = `${base}/comments`;
  return (
    <section aria-labelledby="comments-preview-title" className="flex flex-col gap-(--space-sm)">
      <SectionHeader titleId="comments-preview-title" titleFocusable title={`댓글 ${count}`} link={{ label: "모두 보기", href: listHref }} />
      {comment ? (
        <CommentCard
          key={comment.id}
          comment={comment}
          viewer={viewer}
          next={next}
          replyHref={`${listHref}/${comment.id}`}
          loginVia="gate"
          afterRemoveFocusId="comments-preview-title"
        />
      ) : (
        <div className="flex flex-col items-start gap-(--space-sm) rounded-lg bg-paper-2 p-(--space-lg)">
          <p className="nova-body text-ink-2">아직 댓글이 없어요.</p>
          {viewer.kind === "member" && (
            <Link href={listHref} className={buttonClassName({ variant: "secondary" })}>
              첫 댓글 쓰기
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
