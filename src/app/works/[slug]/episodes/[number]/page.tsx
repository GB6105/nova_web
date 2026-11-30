import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MobileTopBar } from "@/components/site-chrome";
import { FeedbackForm } from "@/components/feedback-form";
import { Gate } from "@/components/gate";
import { ScrollToHash } from "@/components/scroll-to-hash";
import { createClient } from "@/lib/supabase/server";
import { EPISODE_END_ID, episodePath, workPath } from "@/lib/paths";
import { gateReason, resolveEndState, type EndState } from "@/lib/reader";
import { getViewer } from "@/lib/viewer";

type Params = PageProps<"/works/[slug]/episodes/[number]">["params"];

export default function EpisodePage({ params }: PageProps<"/works/[slug]/episodes/[number]">) {
  return (
    <>
        <Suspense>
          <EpisodeTopBar params={params} />
        </Suspense>
        <main className="page-x mx-auto w-full max-w-screen-sm py-6">
          <Suspense fallback={<ReaderSkeleton />}>
            <EpisodeReader params={params} />
          </Suspense>
        </main>
    </>
  );
}

// 모바일 상단바: 작품 상세로 돌아간다(회차 뷰어의 본 디자인은 5-B에서 만든다).
async function EpisodeTopBar({ params }: { params: Params }) {
  const { slug } = await params;
  return <MobileTopBar type="back" title="작품 상세" backHref={workPath(slug)} />;
}

async function EpisodeReader({ params }: { params: Params }) {
  const { slug, number: rawNumber } = await params;
  if (!/^\d{1,6}$/.test(rawNumber)) notFound();
  const number = Number(rawNumber);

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
  const next = episodes[index + 1] ?? null;

  // 본문은 episode_bodies에서만 읽는다. 권한이 없으면 RLS가 행을 주지 않는다(= 게이트).
  const { data: bodyRow, error: bodyError } = await supabase
    .from("episode_bodies")
    .select("body")
    .eq("episode_id", current.id)
    .maybeSingle();
  if (bodyError) throw bodyError;

  const header = (
    <header>
      <Link href={workPath(work.slug)} className="inline-flex min-h-11 items-center text-sm text-black/60 dark:text-white/60">
        ← {work.title}
      </Link>
      <h1 className="mt-1 text-xl font-bold leading-8">{current.title}</h1>
    </header>
  );

  // 회원인데 본문 행이 없으면 권한 문제가 아니라 본문이 아직 등록되지 않은 것이다(게이트를 보이면 가입 화면만 반복된다).
  if (!bodyRow && viewer.nickname !== null) {
    return (
      <>
          {header}
          <p className="mt-8 rounded-2xl bg-black/5 p-5 text-[15px] leading-6 dark:bg-white/5">
            본문을 준비하고 있어요. 잠시 후 다시 확인해 주세요.
          </p>
      </>
    );
  }

  if (!bodyRow) {
    const prologue = episodes.find((episode) => episode.is_prologue);
    return (
      <>
          {header}
          <div className="mt-8">
            <Gate reason={gateReason(viewer)} next={episodePath(work.slug, current.number)} context="locked" />
          </div>
          {prologue && (
            <Link
              href={episodePath(work.slug, prologue.number)}
              className="mt-3 flex min-h-11 items-center justify-center text-[15px] underline underline-offset-4"
            >
              프롤로그 먼저 읽기
            </Link>
          )}
      </>
    );
  }

  const endState = resolveEndState({ viewer, slug: work.slug, current, next });

  return (
    <>
        {header}
        <article className="mt-6 space-y-6 text-[17px] leading-8">
          {bodyRow.body.split(/(?:\r?\n){2,}/).map((paragraph, i) => (
            <p key={i} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </article>
        <section id={EPISODE_END_ID} aria-label="회차 끝" className="mt-12 scroll-mt-20 space-y-3">
          <ScrollToHash id={EPISODE_END_ID} />
          <EpisodeEnd state={endState} episodeId={current.id} userId={viewer.userId} />
          <Link
            href={workPath(work.slug)}
            className="flex min-h-11 items-center justify-center text-[15px] text-black/60 dark:text-white/60"
          >
            목록으로
          </Link>
        </section>
    </>
  );
}

function EpisodeEnd({ state, episodeId, userId }: { state: EndState; episodeId: string; userId: string | null }) {
  switch (state.kind) {
    case "next":
      return (
        <Link
          href={state.href}
          className="flex min-h-14 w-full flex-col items-center justify-center rounded-xl bg-black px-4 py-2 text-white dark:bg-white dark:text-black"
        >
          <span className="text-base font-semibold">다음화</span>
          <span className="max-w-full truncate text-xs opacity-70">{state.title}</span>
        </Link>
      );
    case "feedback":
      // feedback 상태는 회원일 때만 나오므로 userId가 있다.
      return userId ? <FeedbackForm episodeId={episodeId} userId={userId} /> : null;
    case "gate":
      return <Gate reason={state.reason} next={state.next} context={state.context} />;
  }
}

function ReaderSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="h-6 w-24 animate-pulse rounded bg-black/5 dark:bg-white/5" />
      <div className="h-8 w-2/3 animate-pulse rounded bg-black/5 dark:bg-white/5" />
      <div className="h-96 animate-pulse rounded-xl bg-black/5 dark:bg-white/5" />
    </div>
  );
}
