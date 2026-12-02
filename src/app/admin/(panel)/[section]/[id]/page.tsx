import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { dateLabel, kstInput, pageNumber } from "@/lib/admin-input";
import { PageHeader } from "@/components/admin/page-header";
import { AdminForm } from "@/components/admin/form";
import { CoverField, EpisodeBody } from "@/components/admin/edit-fields";
import { TextField } from "@/components/ui/text-field";
import { TextArea } from "@/components/ui/text-area";
import { buttonClassName } from "@/components/ui/button";
const selectClass = "nova-body mt-2 block min-h-13 w-full rounded-md border border-rule bg-paper-2 px-4";
export default async function Page({ params, searchParams }: { params: Promise<{ section: string; id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { section, id } = await params;
  const fresh = id === "new";
  if (section === "feedback" ? !/^[1-9]\d*$/.test(id) : !fresh && !/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) notFound();
  const { supabase } = await requireAdmin();
  const back = <Link className="nova-label flex min-h-11 items-center text-accent" href={`/admin/${section}`}>목록으로</Link>;
  if (section === "works") {
    const result = fresh ? null : await supabase.from("works").select("id,title,slug,status,logline,synopsis,genres,cover_path").eq("id", id).maybeSingle();
    if (result?.error) throw new Error("작품을 불러오지 못했어요."); if (!fresh && !result?.data) notFound();
    const work = result?.data;
    return <><PageHeader title={fresh ? "작품 추가" : "작품 편집"} action={work && <Link href={`/admin/episodes?work=${id}`} className={buttonClassName({ variant: "secondary" })}>회차 관리</Link>} />
      <AdminForm kind="work" id={work?.id}><TextField id={`${section}-${id}-title`} label="작품 제목" name="title" defaultValue={work?.title} required maxLength={200} /><TextField id={`work-${id}-slug`} label="작품 주소" name="slug" defaultValue={work?.slug} required pattern="[a-z0-9-]{2,60}" minLength={2} maxLength={60} help="영문 소문자·숫자·하이픈 2~60자. 공개 후 바꾸면 기존 링크가 달라져요." />
        <TextField id={`work-${id}-logline`} label="한 줄 소개" name="logline" defaultValue={work?.logline ?? ""} maxLength={300} />
        <div className="flex flex-col gap-(--space-xs)"><label htmlFor="synopsis" className="nova-label">작품 소개</label><TextArea id="synopsis" aria-label="작품 소개" name="synopsis" defaultValue={work?.synopsis ?? ""} maxLength={10000} className="resize-y" /></div>
        <TextField id={`work-${id}-genres`} label="장르 태그" name="genres" defaultValue={work?.genres.join(", ")} help="쉼표로 구분해 주세요." maxLength={300} />
        <label className="nova-label">연재 상태<select name="status" defaultValue={work?.status ?? "ongoing"} className={selectClass}><option value="ongoing">연재 중</option><option value="completed">완결</option><option value="hiatus">휴재</option></select></label>
        <CoverField initial={work?.cover_path ?? null} />
      </AdminForm>{work && <nav aria-label="작품 관리" className="flex gap-5 nova-label text-accent"><Link className="flex min-h-11 items-center" href={`/admin/feedback?work=${id}`}>독자 피드백</Link><Link className="flex min-h-11 items-center" href={`/admin/comments?work=${id}`}>댓글 관리</Link></nav>}{back}</>;
  }
  if (section === "episodes") {
    const search = await searchParams;
    const result = fresh ? null : await supabase.from("episodes").select("id,work_id,title,number,is_prologue,publish_at").eq("id", id).maybeSingle();
    if (result?.error) throw new Error("회차를 불러오지 못했어요."); if (!fresh && !result?.data) notFound();
    const episode = result?.data;
    const workId = episode?.work_id ?? (typeof search.work === "string" ? search.work : "");
    if (!/^[\da-f-]{36}$/i.test(workId)) notFound();
    const work = await supabase.from("works").select("title").eq("id", workId).maybeSingle();
    if (work.error) throw new Error("작품을 불러오지 못했어요."); if (!work.data) notFound();
    const body = fresh ? null : await supabase.from("episode_bodies").select("body").eq("episode_id", id).maybeSingle();
    if (body?.error) throw new Error("본문을 불러오지 못했어요.");
    return <><PageHeader title={fresh ? "회차 추가" : "회차 편집"} description={work.data.title} /><AdminForm kind="episode" id={episode?.id}>
      <input type="hidden" name="work_id" value={workId} /><TextField id={`episode-${id}-title`} label="회차 제목" name="title" defaultValue={episode?.title} required maxLength={200} />
      {fresh ? <TextField id={`episode-${id}-number`} label="회차 번호" name="number" type="number" min={0} max={2147483647} step={1} help="비우면 다음 번호를 사용해요. 프롤로그는 0을 권장해요." /> : <p className="nova-label">회차 번호: {episode?.number}</p>}
      <EpisodeBody initial={body?.data?.body ?? ""} />
      <label className="nova-body flex min-h-11 items-center gap-3"><input name="is_prologue" type="checkbox" defaultChecked={episode?.is_prologue} className="size-5 accent-accent" />비회원도 읽을 수 있는 프롤로그</label>
      <TextField id={`episode-${id}-publish`} label="공개 시각 (한국 시간)" name="publish_at" type="datetime-local" defaultValue={kstInput(episode?.publish_at ?? null)} help="비우면 비공개 초안으로 저장돼요. 미래 시각은 예약, 현재·과거 시각은 바로 공개돼요." />
    </AdminForm><Link href={`/admin/episodes?work=${workId}`} className="nova-label flex min-h-11 items-center text-accent">회차 목록으로</Link></>;
  }
  if (section === "feedback") {
    const { data, error } = await supabase.from("admin_feedback_overview").select("id,work_title,episode_number,episode_title,nickname,created_at,read_at,body").eq("id", Number(id)).maybeSingle();
    if (error) throw new Error("피드백을 불러오지 못했어요."); if (!data) notFound();
    return <><PageHeader title="독자 피드백" description={`${data.work_title} · ${data.episode_number}화 ${data.episode_title}`} /><p className="nova-meta text-ink-2">{data.nickname ?? "탈퇴한 회원"} · {dateLabel(data.created_at)}</p><p className="nova-body max-w-160 whitespace-pre-wrap break-words">{data.body}</p><AdminForm kind="feedback" id={id} submit={data.read_at ? "읽지 않음으로 변경" : "읽음 처리"}><input type="hidden" name="read" value={String(!data.read_at)} /></AdminForm>{back}</>;
  }
  if (section === "comments" && !fresh) {
    const { data, error } = await supabase.from("admin_comment_overview").select("id,nickname,body,episode_number,episode_title,created_at,state").eq("id", id).maybeSingle();
    if (error) throw new Error("댓글을 불러오지 못했어요."); if (!data) notFound();
    const reportPage = pageNumber((await searchParams).reportsPage);
    const reports = await supabase.from("reports").select("id,reason,created_at,resolved_at", { count: "exact" }).eq("target_type", "comment").eq("target_id", id).order("id").range((reportPage - 1) * 20, reportPage * 20 - 1);
    if (reports.error) throw new Error("신고를 불러오지 못했어요.");
    return <><PageHeader title="댓글 관리" description={`${data.episode_number}화 ${data.episode_title}`} /><p className="nova-meta text-ink-2">{data.nickname ?? "탈퇴한 회원"} · {dateLabel(data.created_at)}</p><p className="nova-body max-w-160 whitespace-pre-wrap break-words">{data.body}</p>
      {data.state !== "deleted" && <AdminForm kind="comment" id={id} submit={data.state === "hidden" ? "가림 해제" : "댓글 가리기"}><input type="hidden" name="hidden" value={String(data.state !== "hidden")} /><TextField id={`comment-${id}-reason`} label="처리 사유" name="reason" required maxLength={500} /></AdminForm>}
      <h2 className="nova-section">신고 내역</h2>{reports.data.length === 0 && <p className="nova-body text-ink-2">신고 내역이 없어요.</p>}{reports.data.map(report => <section key={report.id} className="flex max-w-160 flex-col gap-3 border-b border-rule py-4"><p className="nova-meta text-ink-2">{dateLabel(report.created_at)} · {report.resolved_at ? "처리 완료" : "미처리"}</p><p className="nova-body whitespace-pre-wrap break-words">{report.reason}</p>{!report.resolved_at && <AdminForm kind="report" id={String(report.id)} submit="신고 처리 완료" />}</section>)}<nav aria-label="신고 페이지" className="flex gap-4 nova-label text-accent">{reportPage > 1 && <Link className="flex min-h-11 items-center" href={`?reportsPage=${reportPage - 1}`}>이전 신고</Link>}{reportPage * 20 < (reports.count ?? 0) && <Link className="flex min-h-11 items-center" href={`?reportsPage=${reportPage + 1}`}>다음 신고</Link>}</nav>{back}</>;
  }
  if (section === "accounts" && !fresh) {
    const { data, error } = await supabase.from("admin_account_overview").select("nickname,granted_at,granted_by_nickname").eq("user_id", id).maybeSingle();
    if (error) throw new Error("관리자를 불러오지 못했어요."); if (!data) notFound();
    return <><PageHeader title="관리자 권한" description={data.nickname ?? "관리자"} /><p className="nova-body">{dateLabel(data.granted_at)} 등록 · 등록한 관리자: {data.granted_by_nickname ?? "최초 등록"}</p><AdminForm kind="remove-admin" id={id} submit="관리자 권한 해제" confirm={`${data.nickname} 님의 관리자 권한을 해제할까요?`} /><p className="nova-meta text-ink-2">마지막 관리자 권한은 해제할 수 없어요.</p>{back}</>;
  }
  notFound();
}
