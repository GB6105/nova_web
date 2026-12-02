import { requireAdmin } from "@/lib/admin";
import { csvCell } from "@/lib/admin-input";
export async function GET(request: Request) {
  const { supabase } = await requireAdmin();
  const search = new URL(request.url).searchParams;
  const work = search.get("work"), unread = search.get("unread") === "1";
  if (work && !/^[\da-f-]{36}$/i.test(work)) return new Response("Invalid work", { status: 400 });
  const maximum = await supabase.from("admin_feedback_overview").select("id").order("id", { ascending: false }).limit(1).maybeSingle();
  if (maximum.error) return new Response("Export unavailable", { status: 503 });
  const ceiling = maximum.data?.id ?? 0;
  const encoder = new TextEncoder();
  let cursor = 0, started = false;
  const stream = new ReadableStream({
    async pull(controller) {
      try {
        if (!started) { controller.enqueue(encoder.encode("\uFEFF작품,회차,회차 제목,닉네임,피드백,받은 시각,읽은 시각\r\n")); started = true; }
        let query = supabase.from("admin_feedback_overview").select("id,work_title,episode_number,episode_title,nickname,body,created_at,read_at").gt("id", cursor).lte("id", ceiling).order("id").limit(500);
        if (work) query = query.eq("work_id", work);
        if (unread) query = query.is("read_at", null);
        const { data, error } = await query;
        if (error) throw error;
        for (const r of data) controller.enqueue(encoder.encode([r.work_title, r.episode_number, r.episode_title, r.nickname ?? "탈퇴한 회원", r.body, r.created_at, r.read_at].map(csvCell).join(",") + "\r\n"));
        if (data.length < 500) controller.close(); else cursor = data[data.length - 1].id!;
      } catch (error) { controller.error(error); }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="nova-feedback.csv"', "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
