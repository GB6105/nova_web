import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./database.types";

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

  // setAll이 마지막으로 만든 response를 그대로 돌려줘야 갱신된 쿠키가 전달된다.
  return response;
}
