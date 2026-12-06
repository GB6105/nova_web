import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { requireAdmin, requestTime } from "@/lib/admin";
import { dateLabel, pageNumber } from "@/lib/admin-input";
import { PageHeader } from "@/components/admin/page-header";
import { TableRow } from "@/components/admin/table-row";
import { AdminForm } from "@/components/admin/form";
import { TextField } from "@/components/ui/text-field";
import { buttonClassName } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

type Table = { headers: readonly string[]; rows: { key: string; cells: readonly string[]; action?: ReactNode }[] };
// 열 수를 headers 튜플로 고정해, 행의 cells 개수가 헤더와 다르면 타입 오류가 나게 한다.
function defineTable<const H extends readonly string[]>(headers: H, rows: { key: string; cells: { [K in keyof H]: string }; action?: ReactNode }[]): Table {
  return { headers, rows };
}
const text = (value: unknown) => String(value ?? "—");
const detail = (section: string, id: string | number | null, label = "보기") => <Link href={`/admin/${section}/${id}`} className="flex min-h-11 items-center justify-end">{label}</Link>;
const statuses: Record<string, string> = { ongoing: "연재 중", completed: "완결", hiatus: "휴재" };
export default async function Page({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { section } = await params;
  if (!["works", "episodes", "feedback", "comments", "members", "mail", "accounts"].includes(section)) notFound();
  const { supabase } = await requireAdmin();
  const search = await searchParams;
  const awaitTime = requestTime();
  const page = pageNumber(search.page), start = (page - 1) * 50;
  const work = typeof search.work === "string" && /^[\da-f-]{36}$/i.test(search.work) ? search.work : undefined;
  let title = "", description = "", table: Table = { headers: [], rows: [] }, count = 0;
  let action: ReactNode, extra: ReactNode;
  if (section === "works") {
    title = "작품"; description = "연재 중인 작품과 공개 상태를 관리해요.";
    const result = await supabase.from("admin_work_overview").select("id,title,status,published_count,episode_count,last_published_at", { count: "exact" }).order("updated_at", { ascending: false }).order("id").range(start, start + 49);
    if (result.error) throw new Error("작품 목록을 불러오지 못했어요."); count = result.count ?? 0;
    table = defineTable(["작품", "상태", "공개 회차", "최근 공개"], result.data.map(r => ({ key: text(r.id), cells: [text(r.title), statuses[r.status ?? ""] ?? "—", `${r.published_count} / ${r.episode_count}`, dateLabel(r.last_published_at)], action: detail(section, r.id, "편집") })));
    action = <Link href="/admin/works/new" className={buttonClassName()}>작품 추가</Link>;
  } else if (section === "episodes") {
    title = "회차"; description = "초안, 예약 회차와 공개된 회차를 관리해요.";
    let query = supabase.from("episodes").select("id,title,number,is_prologue,publish_at,works(title)", { count: "exact" }).order("number", { ascending: false }).order("id");
    if (work) query = query.eq("work_id", work);
    const result = await query.range(start, start + 49);
    if (result.error) throw new Error("회차 목록을 불러오지 못했어요."); count = result.count ?? 0;
    table = defineTable(["회차", "공개 범위", "상태", "공개일 (한국 시간)"], result.data.map(r => ({ key: r.id, cells: [`${work ? "" : `${r.works?.title ?? ""} · `}${r.number}화 ${r.title}`, r.is_prologue ? "누구나" : "회원", !r.publish_at ? "초안" : new Date(r.publish_at).getTime() > awaitTime ? "예약" : "공개", dateLabel(r.publish_at)], action: detail(section, r.id, "편집") })));
    action = <Link href={work ? `/admin/episodes/new?work=${work}` : "/admin/works"} className={buttonClassName()}>{work ? "회차 추가" : "작품 선택"}</Link>;
    if (work) extra = <Link href="/admin/episodes" className="nova-label flex min-h-11 items-center text-accent">모든 작품의 회차</Link>;
  } else if (section === "feedback") {
    title = "독자 피드백"; description = "회차 끝에서 독자가 작가에게만 보낸 의견이에요.";
    let query = supabase.from("admin_feedback_overview").select("id,episode_number,nickname,body,created_at,read_at,work_title", { count: "exact" }).order("id", { ascending: false });
    if (work) query = query.eq("work_id", work);
    if (search.unread === "1") query = query.is("read_at", null);
    const result = await query.range(start, start + 49);
    if (result.error) throw new Error("피드백을 불러오지 못했어요."); count = result.count ?? 0;
    table = defineTable(["회차", "닉네임", "의견", "받은 날"], result.data.map(r => ({ key: text(r.id), cells: [`${r.work_title} · ${r.episode_number}화`, r.nickname ?? "탈퇴한 회원", text(r.body), dateLabel(r.created_at)], action: detail(section, r.id, r.read_at ? "읽음 · 보기" : "읽기") })));
    const filters = new URLSearchParams(); if (work) filters.set("work", work); if (search.unread === "1") filters.set("unread", "1");
    action = <a href={`/admin/feedback.csv?${filters}`} className={buttonClassName({ variant: "secondary" })}>CSV 내보내기</a>;
    filters.delete("unread");
    extra = <nav aria-label="피드백 필터" className="flex gap-5 nova-label text-accent"><Link className="flex min-h-11 items-center" href={`/admin/feedback?${filters}`} aria-current={search.unread !== "1" ? "page" : undefined}>전체</Link><Link className="flex min-h-11 items-center" href={`/admin/feedback?${filters}&unread=1`} aria-current={search.unread === "1" ? "page" : undefined}>읽지 않음</Link></nav>;
  } else if (section === "comments") {
    title = "댓글"; description = "신고되었거나 운영 정책에 어긋난 댓글을 가려요.";
    let query = supabase.from("admin_comment_overview").select("id,episode_number,nickname,body,open_report_count,state", { count: "exact" }).order("created_at", { ascending: false }).order("id");
    if (work) query = query.eq("work_id", work);
    if (search.reported === "1") query = query.gt("open_report_count", 0);
    const result = await query.range(start, start + 49);
    if (result.error) throw new Error("댓글을 불러오지 못했어요."); count = result.count ?? 0;
    table = defineTable(["회차", "닉네임", "댓글", "신고 / 상태"], result.data.map(r => ({ key: text(r.id), cells: [`${r.episode_number}화`, r.nickname ?? "탈퇴한 회원", text(r.body), `${r.open_report_count} / ${r.state === "hidden" ? "가림" : r.state === "deleted" ? "삭제" : "공개"}`], action: detail(section, r.id, "관리") })));
    extra = <nav aria-label="댓글 필터" className="flex gap-5 nova-label text-accent"><Link className="flex min-h-11 items-center" href="/admin/comments">전체</Link><Link className="flex min-h-11 items-center" href="/admin/comments?reported=1">미처리 신고</Link></nav>;
  } else if (section === "members") {
    title = "회원"; description = "가입한 독자 목록이에요.";
    let query = supabase.from("admin_member_overview").select("id,nickname,created_at", { count: "exact" }).order("created_at", { ascending: false }).order("id");
    const nickname = typeof search.nickname === "string" ? search.nickname.trim().slice(0, 12) : "";
    if (nickname) query = query.eq("nickname", nickname);
    const result = await query.range(start, start + 49);
    if (result.error) throw new Error("회원 목록을 불러오지 못했어요."); count = result.count ?? 0;
    table = defineTable(["닉네임", "가입일"], result.data.map(r => ({ key: text(r.id), cells: [text(r.nickname), dateLabel(r.created_at)] })));
    extra = <form className="flex max-w-160 items-end gap-3"><TextField label="닉네임으로 찾기" name="nickname" defaultValue={nickname} maxLength={12} /><button className={buttonClassName({ variant: "secondary" })}>검색</button></form>;
  } else if (section === "mail") {
    title = "메일 이력"; description = "기록된 회차 알림 발송 이력이에요.";
    const result = await supabase.from("episode_notifications").select("episode_id,user_id,sent_at,episodes(number,title),profiles(nickname)", { count: "exact" }).order("sent_at", { ascending: false }).order("episode_id").order("user_id").range(start, start + 49);
    if (result.error) throw new Error("발송 이력을 불러오지 못했어요."); count = result.count ?? 0;
    table = defineTable(["보낸 시각", "종류", "회차", "대상 닉네임"], result.data.map(r => ({ key: `${r.episode_id}-${r.user_id}`, cells: [dateLabel(r.sent_at), "새 회차 알림", `${r.episodes?.number}화 ${r.episodes?.title ?? ""}`, text(r.profiles?.nickname)] })));
    extra = <Notice>메일 발송 서비스가 연결되면 발송 이력이 표시돼요.</Notice>;
  } else {
    title = "관리자"; description = "관리 화면에 들어올 수 있는 계정이에요.";
    const result = await supabase.from("admin_account_overview").select("user_id,nickname,granted_at,granted_by_nickname", { count: "exact" }).order("granted_at").order("user_id").range(start, start + 49);
    if (result.error) throw new Error("관리자 목록을 불러오지 못했어요."); count = result.count ?? 0;
    table = defineTable(["닉네임", "권한", "등록일", "등록한 관리자"], result.data.map(r => ({ key: text(r.user_id), cells: [text(r.nickname), "관리자 · MFA 필수", dateLabel(r.granted_at), r.granted_by_nickname ?? "최초 등록"], action: detail(section, r.user_id, "관리") })));
    extra = <details className="max-w-160"><summary className="nova-label flex min-h-11 cursor-pointer items-center text-accent">관리자 추가</summary><AdminForm kind="add-admin" submit="관리자로 등록" confirm="이 닉네임의 회원에게 모든 관리자 권한을 부여할까요?"><TextField label="서비스 닉네임" name="nickname" required maxLength={12} help="이미 가입한 회원의 서비스 닉네임을 입력해 주세요." /></AdminForm></details>;
  }
  const pageHref = (number: number) => { const query = new URLSearchParams(); for (const [key, value] of Object.entries(search)) if (typeof value === "string") query.set(key, value); query.set("page", String(number)); return `/admin/${section}?${query}`; };
  return <><PageHeader title={title} description={description} action={action} />{extra}
    <div className="w-full overflow-x-auto rounded-sm focus-visible:outline-2 focus-visible:outline-accent" role="region" aria-label={`${title} 표 · 가로로 스크롤할 수 있어요`} tabIndex={0}>
      <div role="table" aria-label={title} className="min-w-190"><TableRow type="header" cells={table.headers} action={<span className="sr-only">관리</span>} />{table.rows.map(row => <TableRow key={row.key} cells={row.cells} action={row.action} />)}</div>
    </div>
    {!table.rows.length && <p className="nova-body py-10 text-center text-ink-2">표시할 항목이 없어요.</p>}
    <nav aria-label="페이지 이동" className="flex items-center justify-between gap-3 nova-label"><span className="text-ink-2">총 {count}개 · {page}페이지</span><div className="flex gap-3">{page > 1 && <Link className={buttonClassName({ variant: "secondary" })} href={pageHref(page - 1)}>이전</Link>}{start + 50 < count && <Link className={buttonClassName({ variant: "secondary" })} href={pageHref(page + 1)}>다음</Link>}</div></nav>
  </>;
}
