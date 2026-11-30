import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import type { Database } from "./database.types";

// Server Component·Route Handler·Server Function용. 요청마다 새로 만든다(전역 변수에 두지 않는다).
// cookies()를 읽으므로 Cache Components에서는 <Suspense> 안쪽에서만 호출한다.
export async function createClient() {
  // 세션 검사(토큰 만료 확인)가 현재 시각을 읽는다. 프리렌더 단계에서 멈추고 요청 시점에만 실행한다.
  await connection();
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component에서는 쿠키를 쓸 수 없다. 세션 갱신은 proxy가 맡는다.
          }
        },
      },
    },
  );
}
