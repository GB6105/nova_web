import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

// /works/* prefetch 요청은 세션 갱신과 존재 확인을 건너뛴다(링크가 보일 때마다 조회가 생기는 것을 막는다). Next.js는 proxy 안에서
// next-router-prefetch 헤더를 지우므로 헤더 구분은 matcher의 missing으로만 할 수 있다(docs: file-conventions/proxy, guides/content-security-policy).
// 나머지 경로는 prefetch여도 세션을 갱신한다.
// 전제: /works 쉘은 세션 데이터를 읽지 않는다. 쉘에서 cookies()를 읽게 바뀌면 이 제외를 재검토한다.
export const config = {
  matcher: [
    // 정적 파일·이미지 최적화·파비콘·이미지·웹 매니페스트 확장자는 제외, /works는 아래 항목이 맡는다
    "/((?!works(?:/|$)|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|webmanifest)$).*)",
    {
      source: "/works/:path*",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
