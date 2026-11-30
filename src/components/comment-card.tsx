"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SignInPrompt } from "@/components/signin-prompt";
import { Button } from "@/components/ui/button";
import { CommentItem } from "@/components/ui/comment-item";
import { Dialog } from "@/components/ui/dialog";
import { TextArea } from "@/components/ui/text-area";
import { formatDate } from "@/lib/format";
import { OPEN_GATE_EVENT } from "@/lib/gate-state";
import { COMMENT_GONE_MESSAGE, COMMENT_MAX, canSubmitText, commentErrorMessage, type FeedRow } from "@/lib/comments";
import { createClient } from "@/lib/supabase/client";

export type CommentViewer = { kind: "guest" | "incomplete" | "member"; userId: string | null };

type Props = {
  comment: FeedRow;
  viewer: CommentViewer;
  // 로그인·가입이 필요한 동작 뒤에 돌아올 경로
  next: string;
  // 답글 버튼을 눌렀을 때 갈 답글 화면 주소(회차 끝 미리보기·댓글 목록에서 쓴다). 답글 수·좋아요 여부는 comment_feed 값을 쓴다.
  replyHref?: string;
  // 답글 화면 안에서는 이동하지 않고 이 동작을 한다(@닉네임 채우기 등)
  onReply?: (nickname: string | null) => void;
  // 회원이 아닐 때 로그인 안내를 보이는 방법. gate: 회차 끝 게이트(뷰어), prompt: 카드 아래 로그인·가입 안내(댓글 화면)
  loginVia?: "gate" | "prompt";
  // 삭제한 뒤 포커스를 옮길 요소 id. 없으면 '삭제된 댓글입니다' 자리로 옮긴다(미리보기처럼 카드가 곧 다른 카드로 바뀌는 곳에서 쓴다).
  afterRemoveFocusId?: string;
};

type Focusable = "edit" | "delete";

// comment_feed 행 하나(원댓글·답글)의 상호작용: 좋아요(낙관적 갱신), 내 댓글 수정(그 자리에서 입력창)·삭제(확인 Dialog).
// 쓰기는 comments insert/update와 rpc('delete_my_comment'), 좋아요는 comment_likes insert/delete만 쓴다.
// 비회원의 좋아요·답글은 바로 OAuth로 보내지 않고 안내(게이트·SignInPrompt)를 먼저 보인다.
export function CommentCard({ comment, viewer, next, replyHref, onReply, loginVia = "prompt", afterRemoveFocusId }: Props) {
  const replyCount = comment.reply_count;
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const placeholderRef = useRef<HTMLDivElement>(null);
  const [isLiked, setIsLiked] = useState(comment.liked_by_me);
  const [likeCount, setLikeCount] = useState(comment.like_count);
  const [likeBusy, setLikeBusy] = useState(false);
  const [body, setBody] = useState(comment.body ?? "");
  const [edited, setEdited] = useState(comment.edited_at !== null);
  const [removed, setRemoved] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 수정을 마치거나 삭제 확인을 취소한 뒤 포커스를 돌려줄 버튼
  const restoreFocus = useRef<Focusable | null>(null);
  const focusPlaceholder = useRef(false);

  useEffect(() => {
    if (editing || confirmDelete) return;
    if (restoreFocus.current) {
      rootRef.current?.querySelector<HTMLElement>(`[data-comment-action="${restoreFocus.current}"]`)?.focus();
      restoreFocus.current = null;
    }
  }, [editing, confirmDelete]);

  useEffect(() => {
    // 삭제한 뒤에는 사라진 버튼 대신 '삭제된 댓글입니다' 자리로 포커스를 옮긴다.
    if (removed && focusPlaceholder.current) {
      focusPlaceholder.current = false;
      placeholderRef.current?.focus();
    }
  }, [removed]);

  function requireMember(): boolean {
    if (viewer.kind === "member" && viewer.userId) return true;
    if (loginVia === "gate") window.dispatchEvent(new Event(OPEN_GATE_EVENT));
    else setShowPrompt(true);
    return false;
  }

  async function toggleLike() {
    if (likeBusy || !requireMember()) return;
    setLikeBusy(true);
    setError(null);
    const was = isLiked;
    // 낙관적 갱신 후 실패하면 되돌린다.
    setIsLiked(!was);
    setLikeCount((n) => Math.max(0, n + (was ? -1 : 1)));
    const supabase = createClient();
    const { error: e } = was
      ? await supabase.from("comment_likes").delete().eq("comment_id", comment.id).eq("user_id", viewer.userId!)
      : await supabase.from("comment_likes").insert({ comment_id: comment.id, user_id: viewer.userId! });
    // 이미 눌러 둔 좋아요(중복 키)는 성공으로 본다.
    if (e && !(e.code === "23505" && !was)) {
      setIsLiked(was);
      setLikeCount((n) => Math.max(0, n + (was ? 1 : -1)));
      setError(commentErrorMessage(e.message, e.code));
    }
    setLikeBusy(false);
  }

  function reply() {
    if (!requireMember()) return;
    if (onReply) onReply(comment.nickname);
    else if (replyHref) router.push(replyHref);
  }

  async function saveEdit() {
    if (saving || !canSubmitText(draft, COMMENT_MAX)) return;
    setSaving(true);
    setError(null);
    // select로 갱신된 행을 받아, 0행이면(RLS가 막는 숨김·삭제 처리된 댓글 등) 오류 없이 지나가지 않게 한다.
    const { data, error: e } = await createClient()
      .from("comments")
      .update({ body: draft.trim() })
      .eq("id", comment.id)
      .select("id");
    setSaving(false);
    if (e) {
      setError(commentErrorMessage(e.message, e.code));
      return;
    }
    if (!data || data.length === 0) {
      // 입력창은 그대로 두고 안내만 보인다(입력한 글을 잃지 않게).
      setError(COMMENT_GONE_MESSAGE);
      return;
    }
    setBody(draft.trim());
    setEdited(true);
    restoreFocus.current = "edit";
    setEditing(false);
  }

  async function remove() {
    // 닫히는 순간 포커스가 body로 빠지지 않게, 실패해도 돌아갈 '삭제' 버튼을 먼저 정해 둔다.
    restoreFocus.current = "delete";
    setConfirmDelete(false);
    setError(null);
    const { error: e } = await createClient().rpc("delete_my_comment", { p_comment: comment.id });
    if (e) {
      setError(commentErrorMessage(e.message, e.code));
      return;
    }
    restoreFocus.current = null;
    if (afterRemoveFocusId) document.getElementById(afterRemoveFocusId)?.focus();
    else focusPlaceholder.current = true;
    setRemoved(true);
    router.refresh();
  }

  if (removed || comment.state === "deleted" || comment.state === "hidden") {
    // 삭제·숨김 처리된 원댓글도 자리를 남기고, 달린 답글은 볼 수 있도록 답글 화면으로 가는 링크를 둔다.
    return (
      <div className="flex w-full flex-col gap-(--space-2xs)">
        <div ref={placeholderRef} tabIndex={-1} className="outline-none">
          <CommentItem state={removed || comment.state === "deleted" ? "deleted" : "hidden"} />
        </div>
        {replyHref && replyCount > 0 && (
          <Link
            href={replyHref}
            className="nova-meta -mt-(--space-2xs) inline-flex min-h-(--size-hit) items-center self-start px-(--space-md) text-ink-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            답글 {replyCount}개 보기
          </Link>
        )}
      </div>
    );
  }

  if (editing) {
    return (
      <div className="flex w-full flex-col gap-(--space-xs)">
        <TextArea
          aria-label="댓글 수정"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={COMMENT_MAX}
          error={Boolean(error)}
          help={error ?? undefined}
          autoFocus
        />
        <div className="flex justify-end gap-(--space-sm)">
          <Button
            variant="ghost"
            onClick={() => {
              setError(null);
              restoreFocus.current = "edit";
              setEditing(false);
            }}
          >
            취소
          </Button>
          <Button disabled={!canSubmitText(draft, COMMENT_MAX)} aria-disabled={saving || undefined} onClick={saveEdit}>
            저장
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="flex w-full flex-col gap-(--space-2xs)">
      <CommentItem
        nickname={comment.nickname ?? "탈퇴한 회원"}
        body={body}
        date={formatDate(comment.created_at)}
        dateTime={comment.created_at}
        best={comment.is_best}
        author={comment.is_admin_reply}
        likeCount={likeCount}
        liked={isLiked}
        likeBusy={likeBusy}
        edited={edited}
        mine={comment.is_mine}
        replyCount={replyCount}
        onLike={toggleLike}
        onReply={reply}
        onEdit={() => {
          setDraft(body);
          setError(null);
          setEditing(true);
        }}
        onDelete={() => setConfirmDelete(true)}
      />
      {error && (
        <p role="alert" className="nova-meta px-(--space-md) text-danger">
          {error}
        </p>
      )}
      {showPrompt && <SignInPrompt kind={viewer.kind === "incomplete" ? "incomplete" : "guest"} next={next} autoFocus />}
      {/* 닫힌 dialog가 카드마다 남지 않도록 필요할 때만 그린다. 취소·Esc로 닫으면 '삭제' 버튼으로 포커스를 돌려준다. */}
      {confirmDelete && (
        <Dialog
          open
          onClose={() => {
            restoreFocus.current = "delete";
            setConfirmDelete(false);
          }}
          title="댓글을 지울까요?"
          body="지운 댓글은 되돌릴 수 없어요. 달린 답글은 남아요."
          cancel="취소"
          confirm="삭제"
          onCancel={() => {
            restoreFocus.current = "delete";
            setConfirmDelete(false);
          }}
          onConfirm={remove}
        />
      )}
    </div>
  );
}
