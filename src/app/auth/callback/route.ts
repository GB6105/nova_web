import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { onboardingPath, safeNext } from "@/lib/paths";

// 카카오 로그인(PKCE) 콜백. 코드를 세션으로 바꾸고,
// 가입을 마치지 않았으면 가입 직후 화면(/onboarding)으로, 마쳤으면 보던 화면(next)으로 보낸다.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  // 카카오 동의 화면에서 취소하는 등 provider 단계에서 실패한 경우
  const providerError = searchParams.get("error");
  if (providerError || !code) {
    return redirectTo(request, errorPath(providerError ?? "missing_code", next));
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return redirectTo(request, errorPath("exchange_failed", next));
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError) {
    return redirectTo(request, errorPath("profile_lookup_failed", next));
  }

  return redirectTo(request, profile ? next : onboardingPath(next));
}

// 오류 화면의 '다시 시도'가 보던 화면으로 돌아갈 수 있게 next를 넘긴다.
function errorPath(reason: string, next: string) {
  return `/auth/error?reason=${encodeURIComponent(reason)}&next=${encodeURIComponent(next)}`;
}

function redirectTo(request: NextRequest, path: string) {
  // 로드밸런서 뒤(Vercel 등)에서는 원래 호스트가 x-forwarded-host로 온다 (Supabase 공식 예제와 같은 처리).
  const forwardedHost = request.headers.get("x-forwarded-host");
  const base =
    process.env.NODE_ENV === "development" || !forwardedHost
      ? request.nextUrl.origin
      : `https://${forwardedHost}`;
  const response = NextResponse.redirect(`${base}${path}`);
  // 세션 쿠키를 쓰는 응답은 캐시하지 않는다.
  response.headers.set("Cache-Control", "private, no-cache, no-store, must-revalidate, max-age=0");
  return response;
}
