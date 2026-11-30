"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const MAX_LENGTH = 2000;

// DB 트리거(feedbacks_before_insert)가 돌려주는 사유를 안내 문구로 바꾼다.
function feedbackErrorMessage(message: string): string {
  if (message.includes("too fast")) return "잠시 후(10초) 다시 보내 주세요.";
  if (message.includes("feedback is closed")) return "다음 화가 공개되어 이 회차의 피드백은 마감되었습니다.";
  if (message.includes("banned word")) return "사용할 수 없는 단어가 들어 있습니다.";
  return "보내지 못했습니다. 잠시 후 다시 시도해 주세요.";
}

export function FeedbackForm({ episodeId, userId }: { episodeId: string; userId: string }) {
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const trimmed = body.trim();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!trimmed || status === "sending") return;
    setStatus("sending");
    setError(null);
    const { error } = await createClient()
      .from("feedbacks")
      .insert({ episode_id: episodeId, user_id: userId, body: trimmed });
    if (error) {
      setStatus("idle");
      setError(feedbackErrorMessage(error.message));
      return;
    }
    setBody("");
    setStatus("sent");
  }

  return (
    <section aria-labelledby="feedback-title" className="rounded-2xl border border-black/10 p-5 dark:border-white/15">
      <h2 id="feedback-title" className="text-lg font-bold">
        최신 화까지 읽으셨어요
      </h2>
      <p className="mt-2 text-[15px] leading-6 text-black/70 dark:text-white/70">
        다음 화에 바라는 점을 작가에게 보내 주세요. 의견은 작가만 확인하며, 여러 번 보낼 수 있습니다.
      </p>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <label htmlFor="feedback-body" className="sr-only">
          작가에게 보낼 의견
        </label>
        <textarea
          id="feedback-body"
          value={body}
          onChange={(event) => {
            setBody(event.target.value);
            if (status === "sent") setStatus("idle");
          }}
          maxLength={MAX_LENGTH}
          rows={4}
          placeholder="이 장면이 좋았어요, 이 인물이 더 나왔으면…"
          className="w-full resize-y rounded-xl border border-black/15 bg-transparent p-3 text-base leading-6 outline-none focus:border-black/50 dark:border-white/20 dark:focus:border-white/60"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-black/50 dark:text-white/50">
            {body.length}/{MAX_LENGTH}
          </span>
          <button
            type="submit"
            disabled={!trimmed || status === "sending"}
            className="min-h-11 rounded-xl bg-black px-5 text-base font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-black"
          >
            {status === "sending" ? "보내는 중…" : "의견 보내기"}
          </button>
        </div>
        <p aria-live="polite" className="text-sm">
          {status === "sent" && <span className="text-emerald-700 dark:text-emerald-400">작가에게 전달했습니다. 고맙습니다!</span>}
          {error && <span className="text-red-600 dark:text-red-400">{error}</span>}
        </p>
      </form>
    </section>
  );
}
