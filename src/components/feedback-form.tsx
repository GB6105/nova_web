"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { TextArea } from "@/components/ui/text-area";
import { FEEDBACK_MAX, canSubmitText, feedbackErrorMessage } from "@/lib/comments";
import { createClient } from "@/lib/supabase/client";

// 최신 회차 끝에서 작가에게 보내는 의견(Figma D1·D2). 작가만 확인하고, 한 사람이 여러 번 보낼 수 있다.
// 10초 간격 제한·다음 화 공개 시 마감·금칙어는 DB 트리거가 돌려주는 사유를 문구로 바꿔 보인다.
export function FeedbackForm({ episodeId, userId }: { episodeId: string; userId: string }) {
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const againRef = useRef<HTMLButtonElement>(null);

  // 보낸 뒤에는 포커스를 사라진 입력창 대신 '의견 더 보내기'로 옮긴다.
  useEffect(() => {
    if (status === "sent") againRef.current?.focus();
  }, [status]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || !canSubmitText(body, FEEDBACK_MAX)) return;
    busy.current = true;
    setStatus("sending");
    setError(null);
    const { error: err } = await createClient()
      .from("feedbacks")
      .insert({ episode_id: episodeId, user_id: userId, body: body.trim() });
    busy.current = false;
    if (err) {
      setStatus("idle");
      setError(feedbackErrorMessage(err.message));
      return;
    }
    setBody("");
    setStatus("sent");
  }

  return (
    <section aria-labelledby="feedback-title" className="flex flex-col gap-(--space-xs)">
      <h2 id="feedback-title" className="nova-item text-ink">
        작가에게 의견 보내기
      </h2>
      {/* 낭독 영역은 처음부터 두고 내용만 나중에 채운다 */}
      <div role="status">{status === "sent" && <Notice>의견을 보냈어요. 작가에게만 전달돼요.</Notice>}</div>
      {status === "sent" ? (
        <Button ref={againRef} variant="ghost" onClick={() => setStatus("idle")} className="w-full">
          의견 더 보내기
        </Button>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-(--space-xs)" noValidate>
          <TextArea
            aria-label="작가에게 보낼 의견"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={FEEDBACK_MAX}
            placeholder="작가에게만 보여요. 댓글로 공개되지 않아요."
            error={Boolean(error)}
            help={error ?? undefined}
          />
          <Button
            type="submit"
            variant="secondary"
            disabled={!canSubmitText(body, FEEDBACK_MAX)}
            aria-disabled={status === "sending" || undefined}
            className="w-full"
          >
            {status === "sending" ? "보내는 중…" : "의견 보내기"}
          </Button>
        </form>
      )}
    </section>
  );
}
