import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Layouts are not authorization boundaries: call this beside every query and mutation.
export const requireAdmin = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims.sub || data.claims.aal !== "aal2") redirect("/admin/auth");
  const role = await supabase.rpc("is_admin");
  if (role.error) throw new Error("관리자 권한을 확인하지 못했어요.");
  if (!role.data) redirect("/admin/auth?denied=1");
  return { supabase, userId: data.claims.sub };
});

// Called only after createClient has crossed the request boundary with connection().
export function requestTime() { return Date.now(); }
