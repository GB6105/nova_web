"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { EPISODE_END_ID } from "@/lib/paths";
import { computeProgress, mergeProgress, shouldSave } from "@/lib/reading-progress";

// 회원(가입 완료)이 본문을 읽는 동안 읽은 위치를 reading_progress에 저장한다(렌더 없음).
// progress는 본문 영역 기준 스크롤 비율이고, 저장값과 비교해 큰 값을 유지한다. 끝 표시(#episode-end)가 보이면 1.
// 몇 초 간격으로 묶어 저장하고, 탭이 숨겨지거나 떠날 때(visibilitychange·pagehide) 한 번 더 보낸다.
// 실패는 조용히 넘긴다(다음 저장 때 다시 시도).
export function ProgressTracker({
  episodeId,
  userId,
  initialProgress,
  articleId,
}: {
  episodeId: string;
  userId: string;
  initialProgress: number | null;
  articleId: string;
}) {
  useEffect(() => {
    const supabase = createClient();
    const article = document.getElementById(articleId);
    if (!article) return;

    let best = initialProgress;
    let lastSaved: number | null = initialProgress;
    let lastSavedAt = 0;
    let saving = false;
    let endVisible = false;

    function current() {
      if (endVisible) return 1;
      const rect = article!.getBoundingClientRect();
      return computeProgress({
        scrollY: window.scrollY,
        viewportHeight: window.innerHeight,
        articleTop: rect.top + window.scrollY,
        articleHeight: rect.height,
      });
    }

    async function save(force: boolean) {
      const next = mergeProgress(best, current());
      best = next;
      const now = Date.now();
      if (saving || !shouldSave({ lastSaved, next, now, lastSavedAt, force })) return;
      saving = true;
      try {
        const { error } = await supabase
          .from("reading_progress")
          .upsert(
            { user_id: userId, episode_id: episodeId, progress: next, updated_at: new Date().toISOString() },
            { onConflict: "user_id,episode_id" },
          );
        if (!error) {
          lastSaved = next;
          lastSavedAt = now;
        }
      } catch {
        // 네트워크 오류는 조용히 넘긴다.
      } finally {
        saving = false;
      }
    }

    const onScroll = () => void save(false);
    const onHide = () => {
      if (document.visibilityState === "hidden") void save(true);
    };
    const onPageHide = () => void save(true);

    const end = document.getElementById(EPISODE_END_ID);
    const observer = end
      ? new IntersectionObserver((entries) => {
          endVisible = entries.some((e) => e.isIntersecting);
          if (endVisible) void save(false);
        })
      : null;
    if (end) observer?.observe(end);

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onPageHide);
    void save(false); // 열자마자 첫 기록(행이 없을 때)
    // 스크롤이 멈춘 뒤에도 마지막 값이 저장되도록 주기적으로 확인한다.
    const timer = setInterval(() => void save(false), 4000);

    return () => {
      clearInterval(timer);
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onPageHide);
      void save(true);
    };
  }, [episodeId, userId, initialProgress, articleId]);

  return null;
}
