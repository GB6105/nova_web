"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RatingInput } from "@/components/ui/rating-input";
import { formatRatingAverage, ratingErrorMessage, shouldShowRatingAverage } from "@/lib/comments";
import { createClient } from "@/lib/supabase/client";

// 회차 끝 평점(Figma D1·D2). 별점은 5점이고 남긴 뒤에는 바꿀 수 없다(ratings는 insert만 허용).
// 이미 평가한 회차는 'N점을 남겼어요.'로 보여 준다. 평균은 평가가 10개 이상일 때만(뷰가 그보다 적으면 null) 보인다.
export function EpisodeRating({
  episodeId,
  userId,
  initialScore,
  average,
  count,
}: {
  episodeId: string;
  userId: string;
  initialScore: number | null;
  average: number | null;
  count: number;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState<number | null>(initialScore);
  const [picked, setPicked] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function confirm(score: number) {
    setError(null);
    const { error: err } = await createClient().from("ratings").insert({ episode_id: episodeId, user_id: userId, score });
    if (err) {
      // 이미 평가한 경우(중복 키)에는 서버 값을 다시 불러 'N점을 남겼어요.' 상태로 맞춘다.
      if (err.code === "23505") {
        // 다른 탭·기기에서 이미 평가한 경우: 서버에 남은 내 점수를 읽어 'N점을 남겼어요.' 상태로 맞춘다.
        const { data } = await createClient()
          .from("ratings")
          .select("score")
          .eq("episode_id", episodeId)
          .eq("user_id", userId)
          .maybeSingle();
        if (data) {
          setSaved(data.score);
          router.refresh();
          return;
        }
      }
      setError(ratingErrorMessage(err.message, err.code));
      throw err;
    }
    setSaved(score);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-(--space-xs)">
      <h2 className="nova-item text-ink">이번 화는 어땠나요?</h2>
      {saved !== null ? (
        <>
          <RatingInput value={saved} confirmed />
          <p className="nova-meta text-ink-2">{saved}점을 남겼어요.</p>
        </>
      ) : (
        <>
          <RatingInput value={picked} onChange={setPicked} onConfirm={confirm} />
          {error ? (
            <p role="alert" className="nova-meta text-danger">
              {error}
            </p>
          ) : (
            <p className="nova-meta text-ink-2">남긴 뒤에는 바꿀 수 없어요.</p>
          )}
        </>
      )}
      {shouldShowRatingAverage(average) && (
        <p className="nova-meta text-ink-2">
          평균 {formatRatingAverage(average)}점 · {count}명이 평가했어요
        </p>
      )}
    </div>
  );
}
