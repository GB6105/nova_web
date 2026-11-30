import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { CommentsPreview } from "@/components/comments-preview";
import { EpisodeRating } from "@/components/episode-rating";
import { FeedbackForm } from "@/components/feedback-form";
import { GateNextButton } from "@/components/gate-next-button";
import { ProgressTracker } from "@/components/progress-tracker";
import { ReaderGate } from "@/components/reader-gate";
import { ReaderSettingsButton } from "@/components/reader-settings";
import { ReaderTop } from "@/components/reader-top";
import { ScrollToHash } from "@/components/scroll-to-hash";
import { SignupDoneNotice } from "@/components/signup-done-notice";
import { buttonClassName } from "@/components/ui/button";
import { ReaderNavBar } from "@/components/ui/reader-nav-bar";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { EPISODE_END_ID, episodePath, workPath } from "@/lib/paths";
import { endExtras } from "@/lib/comments";
import { loadPreviewComment } from "@/lib/comment-data";
import { gateReason, resolveEndState } from "@/lib/reader";
import { getViewer } from "@/lib/viewer";

type Params = PageProps<"/works/[slug]/episodes/[number]">["params"];

const ARTICLE_ID = "reader-article";

// 메타데이터용 조회. 쿠키를 읽지 않는 익명 클라이언트로 공개 회차의 제목만 읽어 캐시한다(본문은 읽지 않는다).
async function getEpisodeMeta(slug: string, number: number) {
  "use cache";
  cacheLife("minutes");
  const supabase = createPublicClient();
  const { data: work, error } = await supabase.from("works").select("id, title").eq("slug", slug).maybeSingle();
  if (error) throw error;
  if (!work) return null;
  const { data: episode, error: episodeError } = await supabase
    .from("episodes")
    .select("title")
    .eq("work_id", work.id)
    .eq("number", number)
    .not("publish_at", "is", null)
    .lte("publish_at", new Date().toISOString())
    .eq("is_adult", false)
    .maybeSingle();
  if (episodeError) throw episodeError;
  return episode ? { workTitle: work.title, episodeTitle: episode.title } : null;
}

// '/episodes/01'처럼 앞에 0이 붙거나 숫자가 아닌 번호는 같은 회차의 다른 주소가 되므로 허용하지 않는다.
function parseEpisodeNumber(raw: string): number | null {
  if (!/^\d{1,6}$/.test(raw)) return null;
  const number = Number(raw);
  return raw === String(number) ? number : null;
}

export async function generateMetadata({ params }: PageProps<"/works/[slug]/episodes/[number]">): Promise<Metadata> {
  const { slug, number: rawNumber } = await params;
  const number = parseEpisodeNumber(rawNumber);
  if (number === null) return {};
  const meta = await getEpisodeMeta(slug, number);
  return meta ? { title: `${meta.episodeTitle} · ${meta.workTitle}` } : {};
}

export default function EpisodePage({ params }: PageProps<"/works/[slug]/episodes/[number]">) {
  return (
    <Suspense fallback={<ReaderSkeleton />}>
      <EpisodeReader params={params} />
    </Suspense>
  );
}

async function EpisodeReader({ params }: { params: Params }) {
  const { slug, number: rawNumber } = await params;
  const number = parseEpisodeNumber(rawNumber);
  if (number === null) notFound();

  const supabase = await createClient();
  const [{ data: work, error: workError }, viewer] = await Promise.all([
    supabase.from("works").select("id, slug, title").eq("slug", slug).maybeSingle(),
    getViewer(),
  ]);
  if (workError) throw workError;
  if (!work) notFound();

  // RLS가 독자에게는 공개된 회차만 준다. 다음 회차 판단도 이 목록으로 한다.
  // 관리자는 RLS상 초안·예약 회차도 보이므로 episode_visible과 같은 조건으로 한 번 더 거른다.
  const { data: episodes, error: episodesError } = await supabase
    .from("episodes")
    .select("id, number, title, is_prologue")
    .eq("work_id", work.id)
    .not("publish_at", "is", null)
    .lte("publish_at", new Date().toISOString())
    .eq("is_adult", false)
    .order("number");
  if (episodesError) throw episodesError;

  const index = episodes.findIndex((episode) => episode.number === number);
  if (index < 0) notFound();
  const current = episodes[index];
  const prev = episodes[index - 1] ?? null;
  const next = episodes[index + 1] ?? null;
  const isMember = viewer.nickname !== null;

  // 본문은 episode_bodies에서만 읽는다. 권한이 없으면 RLS가 행을 주지 않는다(= 게이트).
  // 댓글 수는 comment_feed에서 보이는 댓글만 센다(삭제·숨김 제외). 읽은 위치는 회원만 읽는다.
  const [bodyRes, commentsRes, progressRes, ownRatingRes, statsRes, preview] = await Promise.all([
    supabase.from("episode_bodies").select("body").eq("episode_id", current.id).maybeSingle(),
    supabase
      .from("comment_feed")
      .select("id", { count: "exact", head: true })
      .eq("episode_id", current.id)
      .eq("state", "visible"),
    isMember && viewer.userId
      ? supabase
          .from("reading_progress")
          .select("progress")
          .eq("user_id", viewer.userId)
          .eq("episode_id", current.id)
          .maybeSingle()
      : null,
    // 평점: 내 점수(ratings는 본인 행만 읽힘)와 회차 통계(평균은 평가 10개 이상일 때만 값이 있다)
    isMember && viewer.userId
      ? supabase.from("ratings").select("score").eq("episode_id", current.id).eq("user_id", viewer.userId).maybeSingle()
      : null,
    supabase.from("episode_rating_stats").select("rating_count, rating_avg").eq("episode_id", current.id).maybeSingle(),
    loadPreviewComment(supabase, current.id),
  ]);
  if (bodyRes.error) throw bodyRes.error;
  if (commentsRes.error) throw commentsRes.error;
  if (progressRes?.error) throw progressRes.error;
  if (ownRatingRes?.error) throw ownRatingRes.error;
  if (statsRes.error) throw statsRes.error;
  const bodyRow = bodyRes.data;
  const commentCount = commentsRes.count ?? 0;

  const top = (
    <ReaderTop
      work={work.title}
      episode={current.title}
      backHref={workPath(work.slug)}
      settings={<ReaderSettingsButton />}
    />
  );
  // 비회원·가입 미완료 회원이 잠긴 회차로 가는 다음화(›)는 이동 대신 게이트를 연다.
  const nextLocked = !isMember && next !== null && !next.is_prologue;
  const nav = (hasEnd: boolean) => (
    <ReaderNavBar
      commentCount={commentCount}
      commentsHref={`${episodePath(work.slug, current.number)}/comments`}
      ratingHref={hasEnd ? (isMember ? "#episode-rating" : `#${EPISODE_END_ID}`) : undefined}
      prevHref={prev ? episodePath(work.slug, prev.number) : undefined}
      nextHref={next && !nextLocked ? episodePath(work.slug, next.number) : undefined}
      nextSlot={nextLocked ? <GateNextButton /> : undefined}
    />
  );
  const heading = (
    <h1 className="sr-only">
      {work.title} {current.title}
    </h1>
  );

  // 회원인데 본문 행이 없으면 권한 문제가 아니라 본문이 아직 등록되지 않은 것이다(게이트를 보이면 가입 화면만 반복된다).
  if (!bodyRow && isMember) {
    return (
      <>
        {top}
        <Column>
          {heading}
          <p className="nova-body rounded-lg bg-paper-2 p-(--space-lg) text-ink">
            본문을 준비하고 있어요. 잠시 후 다시 확인해 주세요.
          </p>
        </Column>
        {nav(false)}
      </>
    );
  }

  if (!bodyRow) {
    const prologue = episodes.find((episode) => episode.is_prologue);
    return (
      <>
        {top}
        <Column>
          {heading}
          <ReaderGate reason={gateReason(viewer)} next={episodePath(work.slug, current.number)} context="locked" />
          {prologue && (
            <Link
              href={episodePath(work.slug, prologue.number)}
              className={buttonClassName({ variant: "ghost", className: "mt-(--space-sm) w-full" })}
            >
              프롤로그 먼저 읽기
            </Link>
          )}
        </Column>
        {nav(false)}
      </>
    );
  }

  const endState = resolveEndState({ viewer, slug: work.slug, current, next });
  const endLabel = current.is_prologue ? "프롤로그 끝" : `${current.number}화 끝`;
  const extras = endExtras({ isMember, isLatest: next === null });
  const base = episodePath(work.slug, current.number);
  const commentViewer = {
    kind: isMember ? ("member" as const) : viewer.userId ? ("incomplete" as const) : ("guest" as const),
    userId: viewer.userId,
  };

  return (
    <>
      {top}
      <Column>
        {heading}
        <article id={ARTICLE_ID} className="flex flex-col gap-(--space-lg) text-ink">
          {bodyRow.body.split(/(?:\r?\n){2,}/).map((paragraph, i) => (
            <p key={i} className="nova-reader whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </article>
        <section
          id={EPISODE_END_ID}
          aria-label="회차 끝"
          className="flex scroll-mt-[calc(var(--size-control)+var(--space-xl))] flex-col gap-(--space-xl)"
        >
          <ScrollToHash id={EPISODE_END_ID} />
          <p className="nova-meta text-center text-ink-2">{endLabel}</p>
          {endState.kind === "gate" && <ReaderGate reason={endState.reason} next={endState.next} context={endState.context} />}
          {extras.rating && viewer.userId && (
            <div id="episode-rating" className="scroll-mt-[calc(var(--size-control)+var(--space-xl))]">
              <EpisodeRating
                episodeId={current.id}
                userId={viewer.userId}
                initialScore={ownRatingRes?.data?.score ?? null}
                average={statsRes.data?.rating_avg ?? null}
                count={statsRes.data?.rating_count ?? 0}
              />
            </div>
          )}
          {extras.feedback && viewer.userId && <FeedbackForm episodeId={current.id} userId={viewer.userId} />}
          {extras.commentsPreview && (
            <CommentsPreview
              comment={preview.row}
              viewer={commentViewer}
              count={commentCount}
              base={base}
              next={`${base}#${EPISODE_END_ID}`}
            />
          )}
          <Link href={workPath(work.slug)} className={buttonClassName({ variant: "ghost", className: "w-full" })}>
            목록으로
          </Link>
        </section>
      </Column>
      {isMember && viewer.userId && (
        <ProgressTracker
          episodeId={current.id}
          userId={viewer.userId}
          initialProgress={progressRes?.data?.progress ?? null}
          articleId={ARTICLE_ID}
        />
      )}
      {nav(true)}
    </>
  );
}

// 본문 열: 모바일은 좌우 space/lg, 데스크톱은 max-w-read(680) 가운데. 고정 하단 바에 가리지 않게 아래 여백을 둔다.
function Column({ children }: { children: React.ReactNode }) {
  return (
    <main className="safe-x-lg pt-(--space-xl)">
      <div className="mx-auto flex max-w-read flex-col gap-(--space-xl) pb-[calc(2*var(--size-control))]">
        <SignupDoneNotice />
        {children}
      </div>
      <div aria-hidden className="safe-bottom box-content h-(--space-2xl)" />
    </main>
  );
}

function ReaderSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="safe-top">
        <div className="h-[calc(var(--size-control)+var(--space-xs))] border-b border-rule" />
      </div>
      <div className="safe-x-lg space-y-(--space-lg) pt-(--space-xl)">
        <div className="mx-auto max-w-read space-y-(--space-lg)">
          <div className="h-24 animate-pulse rounded-lg bg-paper-2" />
          <div className="h-24 animate-pulse rounded-lg bg-paper-2" />
          <div className="h-24 animate-pulse rounded-lg bg-paper-2" />
        </div>
      </div>
    </div>
  );
}
