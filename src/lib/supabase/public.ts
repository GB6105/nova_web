import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// 쿠키를 읽지 않는 익명 클라이언트. 공개 데이터만 읽는 'use cache' 함수(예: generateMetadata)에서 쓴다.
export function createPublicClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
