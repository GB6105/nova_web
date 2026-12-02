"use server";

import { interpretWithdrawResponse, type WithdrawOutcome } from "@/lib/mypage";
import { createClient } from "@/lib/supabase/server";

// 회원 탈퇴. 브라우저에서 Edge Function을 직접 부르지 않고, 이 서버 코드에서 회원의 access_token으로 호출한다.
// POST {SUPABASE_URL}/functions/v1/withdraw · Authorization: Bearer <access_token> · apikey: <publishable key>
// 응답 200 {ok}, 401, 403 mfa_required, 409 last_admin, 410 already_withdrawn, 500 auth_unavailable 등은 interpretWithdrawResponse가 문구로 바꾼다.
// 성공(또는 이미 탈퇴)하면 이 기기의 세션 쿠키를 정리한다(signOut local).
export async function withdrawAccount(): Promise<WithdrawOutcome> {
  const supabase = await createClient();
  // access_token만 필요하다(검증은 Edge Function이 서명으로 한다). 회원 확인은 getClaims로 먼저 한다.
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return interpretWithdrawResponse(401, null);
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) return interpretWithdrawResponse(401, null);

  let status: number;
  let code: string | null = null;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/withdraw`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    status = res.status;
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    code = body?.error ?? null;
  } catch {
    // 네트워크 오류: 탈퇴 여부를 알 수 없으니 계정을 건드리지 않고 다시 시도하도록 알린다.
    return interpretWithdrawResponse(0, null);
  }

  const outcome = interpretWithdrawResponse(status, code);
  if (outcome.kind === "done" || outcome.kind === "already") {
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) console.error("withdraw: signOut failed", error.message);
  }
  return outcome;
}
