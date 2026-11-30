"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { EPISODE_END_ID } from "@/lib/paths";
import { computeProgress, mergeProgress, retryDelay, shouldSave } from "@/lib/reading-progress";

// 회원(가입 완료)이 본문을 읽는 동안 읽은 위치를 reading_progress에 저장한다(렌더 없음).
// progress는 본문 영역 기준 스크롤 비율이다. 큰 값 유지는 서버(트리거)가 맡고, 여기서 저장값과 비교하는 것은 쓰기를 줄이기 위해서다.
// updated_at은 보내지 않는다(서버 now()). 끝 표시(#episode-end)가 보이면 1.
// 몇 초 간격으로 묶어 저장하고, 탭이 숨겨지거나 떠날 때(visibilitychange·pagehide)는 keepalive 요청으로 한 번 더 보낸다.
// 실패는 조용히 넘기고 지수 백오프(4초→8초→…→60초)로 다시 시도한다.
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
    let failures = 0;
    let retryAt = 0;
    // 페이지를 떠날 때는 비동기로 세션을 읽을 수 없어, 정상 저장 때마다 액세스 토큰을 미리 받아 둔다.
    let token: string | null = null;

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

    // 페이지를 떠나는 중에도 끝까지 전송되도록 keepalive fetch로 PostgREST upsert를 직접 보낸다.
    // supabase-js의 upsert는 요청별 fetch 옵션을 받지 못해 이 경로만 직접 요청한다.
    function flushKeepalive(value: number) {
      if (!token) return false;
      try {
        void fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/reading_progress?on_conflict=user_id,episode_id`, {
          method: "POST",
          keepalive: true,
          headers: {
            apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates,return=minimal",
          },
          body: JSON.stringify({ user_id: userId, episode_id: episodeId, progress: value }),
        }).catch(() => {});
        lastSaved = value;
        return true;
      } catch {
        return false;
      }
    }

    async function save(force: boolean) {
      const next = mergeProgress(best, current());
      best = next;
      const now = Date.now();
      if (saving || !shouldSave({ lastSaved, next, now, lastSavedAt, force })) return;
      if (force && flushKeepalive(next)) return;
      if (now < retryAt) return;
      saving = true;
      try {
        const { error } = await supabase
          .from("reading_progress")
          .upsert({ user_id: userId, episode_id: episodeId, progress: next }, { onConflict: "user_id,episode_id" });
        if (error) throw error;
        lastSaved = next;
        lastSavedAt = now;
        failures = 0;
        retryAt = 0;
        const { data } = await supabase.auth.getSession();
        token = data.session?.access_token ?? token;
      } catch {
        // 조용히 넘기고 백오프 뒤에 다시 시도한다.
        failures += 1;
        retryAt = Date.now() + retryDelay(failures);
      } finally {
        saving = false;
      }
    }

    void supabase.auth.getSession().then(({ data }) => {
      token = data.session?.access_token ?? null;
    });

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
