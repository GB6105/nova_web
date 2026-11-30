"use client";

import { useRef, useState } from "react";
import { CommentCard, type CommentViewer } from "@/components/comment-card";
import { CommentWrite } from "@/components/comment-write";
import { SignInPrompt } from "@/components/signin-prompt";
import { applyReplyMention, type FeedRow } from "@/lib/comments";

// 답글 화면(Figma D4): 원댓글 + 답글 목록(들여쓰기) + 작성창. 답글은 1단계만이라 답글에 답할 때도 같은 원댓글 아래에
// '@닉네임 '을 채워 단다.
export function ReplyThread({
  parent,
  replies,
  viewer,
  episodeId,
  next,
}: {
  parent: FeedRow;
  replies: FeedRow[];
  viewer: CommentViewer;
  episodeId: string;
  next: string;
}) {
  const [text, setText] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  // 초안은 지우지 않는다. 원댓글에 답할 때는 포커스만 옮기고, 답글에 답할 때는 맨 앞 '@멘션'만 바꾸거나 초안 앞에 붙인다.
  function replyTo(nickname: string | null) {
    setText((draft) => applyReplyMention(draft, nickname));
    // 값이 반영된 뒤 입력창으로 포커스를 옮기고 커서를 끝에 둔다.
    requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  }

  return (
    <div className="flex flex-col gap-(--space-md)">
      <CommentCard comment={parent} viewer={viewer} next={next} onReply={() => replyTo(null)} />
      {replies.length > 0 && (
        <div className="flex flex-col gap-(--space-sm) pl-(--space-lg)">
          {replies.map((reply) => (
            <CommentCard
              key={reply.id}
              comment={reply}
              viewer={viewer}
              next={next}
              onReply={replyTo}
            />
          ))}
        </div>
      )}
      {viewer.kind === "member" && viewer.userId ? (
        <CommentWrite
          episodeId={episodeId}
          userId={viewer.userId}
          parentId={parent.id}
          label="답글 쓰기"
          placeholder="답글을 남겨 주세요"
          value={text}
          onValueChange={setText}
          textareaRef={ref}
        />
      ) : (
        <SignInPrompt kind={viewer.kind === "incomplete" ? "incomplete" : "guest"} next={next} />
      )}
    </div>
  );
}
