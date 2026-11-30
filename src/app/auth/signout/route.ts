import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  // 이 기기의 세션만 끝낸다(기본값 global은 다른 기기까지 로그아웃시킨다).
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) console.error("signOut failed", error.message);
  // POST 다음에는 303으로 GET 이동
  const response = NextResponse.redirect(new URL("/", request.url), { status: 303 });
  response.headers.set("Cache-Control", "private, no-cache, no-store, must-revalidate, max-age=0");
  return response;
}
