import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { parseWorkRoute, type WorkRoute } from "../work-route";
import type { Database } from "./database.types";

// 없는 작품·회차 주소를 응답이 시작되기 전에 가려낸다. Cache Components에서는 페이지 안의 notFound()가
// 쉘이 나간 뒤에 실행돼 상태가 200이 되므로, 404 상태는 프록시에서만 줄 수 있다(Next.js 문서: file-conventions/loading의 Status codes).
// 쿠키를 쓰지 않는 익명 클라이언트로 공개 조건(공개 시각 지남, 성인 회차 아님)에 맞는 행이 있는지만 본다.
// 조회가 실패하거나 느리면(1.5초 초과) 없다고 단정하지 않고 그대로 통과시켜 페이지가 판단한다.
// prefetch 요청은 proxy.ts의 matcher가 이 확인을 거치지 않게 걸러 낸다.
const LOOKUP_TIMEOUT_MS = 1500;

async function isMissingWorkRoute(route: WorkRoute, session: SupabaseClient<Database>): Promise<boolean> {
  if (route.invalid) return true;
  const signal = AbortSignal.timeout(LOOKUP_TIMEOUT_MS);
  const anon = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  if (route.number === null) {
    const { data, error } = await anon.from("works").select("id").eq("slug", route.slug).abortSignal(signal).maybeSingle();
    return !error && data === null;
  }
  const { data, error } = await anon
    .from("works")
    .select("id, episodes!inner(id,number,is_prologue)")
    .eq("slug", route.slug)
    .eq("episodes.number", route.number)
    .not("episodes.publish_at", "is", null)
    .lte("episodes.publish_at", new Date().toISOString())
    .eq("episodes.is_adult", false)
    .abortSignal(signal)
    .maybeSingle();
  if (error) return false;
  if (!data) return true;
  if (route.commentId) {
    const episode = data.episodes[0];
    // Preserve the login/onboarding gate for locked discussions. Only users who can read
    // the thread get an existence check; select identifiers, never comment bodies.
    // 답글 id도 존재하면 통과시킨다(페이지가 부모 스레드로 redirect한다).
    const canRead = episode.is_prologue || (await session.rpc("is_member").abortSignal(signal)).data === true;
    if (canRead) {
      const comment = await session.from("comment_feed").select("id").eq("id", route.commentId).eq("episode_id", episode.id).abortSignal(signal).maybeSingle();
      return !comment.error && comment.data === null;
    }
  }
  return false;
}

// 요청마다 만료된 액세스 토큰을 갱신해 Server Component와 브라우저 쿠키를 맞춘다.
// 접근 제어는 여기서 하지 않는다(본문 게이트는 DB RLS가 한다).
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          // 인증 쿠키를 쓰는 응답은 CDN·프록시가 캐시하면 안 된다(@supabase/ssr이 넘겨 주는 헤더).
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  // createServerClient와 getClaims() 사이에 다른 코드를 넣지 않는다(세션이 끊길 수 있음).
  await supabase.auth.getClaims();

  const route = parseWorkRoute(request.nextUrl.pathname);
  if (route && (await isMissingWorkRoute(route, supabase))) {
    // 어느 라우트와도 맞지 않는 주소로 다시 쓰면 루트 not-found가 404 상태로 그려진다. 갱신된 쿠키는 그대로 싣는다.
    const missing = NextResponse.rewrite(new URL("/not-found-rewrite", request.url));
    response.cookies.getAll().forEach((cookie) => missing.cookies.set(cookie));
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() === "cache-control" || key.toLowerCase() === "expires" || key.toLowerCase() === "pragma") missing.headers.set(key, value);
    });
    return missing;
  }

  // setAll이 마지막으로 만든 response를 그대로 돌려줘야 갱신된 쿠키가 전달된다.
  return response;
}
