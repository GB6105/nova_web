import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";

// Client Component용. createBrowserClient는 브라우저에서 싱글턴으로 동작한다.
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
