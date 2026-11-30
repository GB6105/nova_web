// 페이지를 떠나는 중에도 끝까지 전송되는 keepalive 요청. supabase-js의 upsert는 요청별 fetch 옵션을 받지 못해,
// 이 경로만 PostgREST로 직접 보낸다. 액세스 토큰은 호출하는 쪽이 미리 받아 둔다(떠나는 중에는 비동기로 세션을 읽을 수 없다).
// 응답이 ok일 때만 true. 페이지가 사라지면 응답을 받지 못할 수 있으므로 false여도 실패로 단정하지 않는다.
export async function upsertReadingProgressKeepalive(params: {
  accessToken: string;
  userId: string;
  episodeId: string;
  progress: number;
}): Promise<boolean> {
  const { accessToken, userId, episodeId, progress } = params;
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/reading_progress?on_conflict=user_id,episode_id`,
      {
        method: "POST",
        keepalive: true,
        headers: {
          apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify({ user_id: userId, episode_id: episodeId, progress }),
      },
    );
    return res.ok;
  } catch {
    return false;
  }
}
