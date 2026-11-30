import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatDate, WORK_STATUS_LABEL } from "@/lib/format";
import { episodePath } from "@/lib/paths";
import { getViewer } from "@/lib/viewer";

export default function WorkPage({ params }: PageProps<"/works/[slug]">) {
  return (
    <main className="page-x mx-auto w-full max-w-screen-sm py-6">
      <Suspense fallback={<div className="h-80 animate-pulse rounded-xl bg-black/5 dark:bg-white/5" />}>
        <WorkDetail params={params} />
      </Suspense>
    </main>
  );
}

async function WorkDetail({ params }: { params: PageProps<"/works/[slug]">["params"] }) {
  const { slug } = await params;
  const supabase = await createClient();
  const [{ data: work, error }, viewer] = await Promise.all([
    supabase
      .from("works")
      .select("id, slug, title, logline, synopsis, genres, status")
      .eq("slug", slug)
      .maybeSingle(),
    getViewer(),
  ]);
  if (error) throw error;
  if (!work) notFound();

  // RLS가 독자에게는 공개된 회차만 준다. 관리자는 RLS상 초안·예약 회차도 보이므로
  // 독자 화면에서는 episode_visible과 같은 조건(공개 시각 지남, 성인 회차 아님)으로 한 번 더 거른다.
  const { data: episodes, error: episodesError } = await supabase
    .from("episodes")
    .select("id, number, title, is_prologue, publish_at")
    .eq("work_id", work.id)
    .not("publish_at", "is", null)
    .lte("publish_at", new Date().toISOString())
    .eq("is_adult", false)
    .order("number");
  if (episodesError) throw episodesError;

  const isMember = viewer.nickname !== null;
  const first = episodes[0];

  return (
    <>
      <p className="text-xs text-black/55 dark:text-white/55">
        {[WORK_STATUS_LABEL[work.status] ?? work.status, ...work.genres].join(" · ")}
      </p>
      <h1 className="mt-1 text-2xl font-bold">{work.title}</h1>
      {work.logline && <p className="mt-2 text-[15px] font-medium leading-6">{work.logline}</p>}
      {work.synopsis && (
        <p className="mt-3 text-[15px] leading-7 text-black/70 dark:text-white/70">{work.synopsis}</p>
      )}

      {first && (
        <Link
          href={episodePath(work.slug, first.number)}
          className="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-black text-base font-semibold text-white dark:bg-white dark:text-black"
        >
          첫 화부터 읽기
        </Link>
      )}

      <h2 className="mt-8 text-base font-bold">회차 {episodes.length}</h2>
      {episodes.length === 0 ? (
        <p className="mt-3 text-[15px] text-black/60 dark:text-white/60">아직 공개된 회차가 없어요.</p>
      ) : (
        <ol className="mt-2 divide-y divide-black/10 dark:divide-white/10">
          {episodes.map((episode) => {
            const locked = !isMember && !episode.is_prologue;
            return (
              <li key={episode.id}>
                <Link
                  href={episodePath(work.slug, episode.number)}
                  className="flex min-h-14 items-center justify-between gap-3 py-3"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-medium">{episode.title}</span>
                    <span className="block text-xs text-black/50 dark:text-white/50">
                      {formatDate(episode.publish_at)}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-black/55 dark:text-white/55">
                    {episode.is_prologue ? "무료 공개" : locked ? "가입 후 열람" : ""}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
