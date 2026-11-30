"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { upsertReadingProgressKeepalive } from "@/lib/supabase/keepalive";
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
    // 페이지를 떠날 때는 비동기로 세션을 읽을 수 없어, 액세스 토큰을 미리 받아 둔다(onAuthStateChange).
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

    async function save(force: boolean) {
      const next = mergeProgress(best, current());
      best = next;
      const now = Date.now();
      if (!shouldSave({ lastSaved, next, now, lastSavedAt, force })) return;
      // 떠나는 중의 강제 저장은 진행 중인 일반 저장과 상관없이 보낸다(서버가 큰 값을 유지하므로 겹쳐도 안전하다).
      // 응답이 ok일 때만 저장된 것으로 본다. 페이지가 먼저 사라지면 응답이 없어도 괜찮다(다음 방문·저장에서 이어진다).
      if (force && token) {
        void upsertReadingProgressKeepalive({ accessToken: token, userId, episodeId, progress: next }).then((ok) => {
          if (ok && next > (lastSaved ?? -1)) lastSaved = next;
        });
        return;
      }
      if (saving || now < retryAt) return;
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
      } catch {
        // 조용히 넘기고 백오프 뒤에 다시 시도한다.
        failures += 1;
        retryAt = Date.now() + retryDelay(failures);
      } finally {
        saving = false;
      }
    }

    // 토큰은 인증 상태가 바뀔 때마다(최초 세션·갱신 포함) 받아 둔다. 저장 성공 여부와 무관하다.
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      token = session?.access_token ?? null;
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
      authListener.subscription.unsubscribe();
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onPageHide);
      void save(true);
    };
  }, [episodeId, userId, initialProgress, articleId]);

  return null;
}
