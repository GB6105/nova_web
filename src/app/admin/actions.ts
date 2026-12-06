"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { FormError, isCoverPath, publishTime, uuid } from "@/lib/admin-input";

export async function saveAdminForm(_previous: { error: string; success: string }, form: FormData) {
  const { supabase, userId } = await requireAdmin();
  const value = (key: string) => String(form.get(key) ?? "").trim();
  const required = (key: string, max = 200) => { const result = value(key); if (!result || [...result].length > max) throw new FormError("필수 항목과 글자 수를 확인해 주세요."); return result; };
  let destination = "";
  try {
    const kind = value("kind");
    if (kind === "work") {
      const slug = value("slug"), status = value("status");
      if (!/^[a-z0-9-]{2,60}$/.test(slug)) throw new FormError("주소는 영문 소문자·숫자·하이픈 2~60자로 입력해 주세요.");
      if (!["ongoing", "completed", "hiatus"].includes(status)) throw new FormError("연재 상태를 확인해 주세요.");
      const row = { title: required("title"), slug, status, logline: value("logline"), synopsis: value("synopsis"), genres: value("genres").split(",").map(s => s.trim()).filter(Boolean).slice(0, 20), cover_path: value("cover_path") || null };
      if (row.cover_path && !isCoverPath(row.cover_path)) throw new FormError("표지를 다시 올려 주세요.");
      const result = value("id") ? await supabase.from("works").update(row).eq("id", uuid(value("id"))).select("id").single() : await supabase.from("works").insert(row).select("id").single();
      if (result.error) throw result.error;
      if (!value("id")) destination = `/admin/works/${result.data.id}`;
    } else if (kind === "episode") {
      const number = value("number");
      if (number && (!/^\d{1,8}$/.test(number) || Number(number) > 2147483647)) throw new FormError("회차 번호는 0 이상의 정수로 입력해 주세요.");
      // CLI-generated RPC types omit nullable arguments; the SQL explicitly accepts null for drafts/new episodes.
      const result = await supabase.rpc("admin_save_episode", { p_work: uuid(value("work_id")), p_episode: (value("id") ? uuid(value("id")) : null) as unknown as string, p_title: required("title"), p_body: required("body", 300000), p_is_prologue: value("is_prologue") === "on", p_publish_at: publishTime(value("publish_at")) as unknown as string, ...(number ? { p_number: Number(number) } : {}) });
      if (result.error) throw result.error;
      if (!value("id")) destination = `/admin/episodes/${result.data}`;
    } else if (kind === "author") {
      const bio = value("bio");
      if ([...bio].length > 80) throw new FormError("소개는 80자까지 입력할 수 있어요.");
      const { error } = await supabase.from("author_profile").update({ pen_name: required("pen_name", 20), bio }).eq("id", true).select("id").single();
      if (error) throw error;
    } else if (kind === "feedback") {
      if (!/^[1-9]\d*$/.test(value("id")) || !Number.isSafeInteger(Number(value("id")))) throw new FormError("대상을 확인해 주세요.");
      const { error } = await supabase.rpc("admin_set_feedback_read", { p_feedback: Number(value("id")), p_read: value("read") === "true" });
      if (error) throw error;
    } else if (kind === "comment") {
      const { error } = await supabase.rpc("admin_set_comment_hidden", { p_comment: uuid(value("id")), p_hidden: value("hidden") === "true", p_reason: required("reason", 500) });
      if (error) throw error;
    } else if (kind === "report") {
      if (!/^[1-9]\d*$/.test(value("id"))) throw new FormError("대상을 확인해 주세요.");
      const { error } = await supabase.from("reports").update({ resolved_at: new Date().toISOString(), resolved_by: userId }).eq("id", Number(value("id"))).select("id").single();
      if (error) throw error;
    } else if (kind === "add-admin") {
      const { error } = await supabase.rpc("admin_add_admin", { p_nickname: required("nickname", 12) });
      if (error) throw error;
    } else if (kind === "remove-admin") {
      const { error } = await supabase.rpc("admin_remove_admin", { p_user: uuid(value("id")) });
      if (error) throw error;
    } else throw new FormError("요청을 확인해 주세요.");
  } catch (error) {
    const message = error && typeof error === "object" && "message" in error ? String(error.message) : "";
    // 입력 검사 오류(FormError)와 알려진 DB 오류만 정해진 문구로 보이고, 나머지는 일반 문구로 가린다. 예상하지 못한 오류의 원인만 서버 로그에 남긴다.
    const known = error instanceof FormError ? message : message.includes("last admin") ? "마지막 관리자는 해제할 수 없어요." : message.includes("already admin") ? "이미 관리자로 등록된 닉네임이에요." : message.includes("member not found") ? "해당 닉네임의 회원을 찾지 못했어요." : message.includes("duplicate key") ? "같은 주소나 회차 번호가 이미 있어요." : null;
    const mapped = known ?? "저장하지 못했어요. 내용을 확인하고 다시 시도해 주세요.";
    if (known === null) console.error("admin action failed:", error);
    return { error: mapped, success: "" };
  }
  revalidatePath("/", "layout");
  if (destination) redirect(destination);
  return { error: "", success: "저장했어요." };
}
