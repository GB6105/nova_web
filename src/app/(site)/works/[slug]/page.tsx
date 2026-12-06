import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { ShareButton } from "@/components/share-button";
import { buttonClassName } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { EpisodeRow } from "@/components/ui/episode-row";
import { Icon } from "@/components/ui/icon";
import { IconLink } from "@/components/ui/icon-button";
import { SectionHeader } from "@/components/ui/section-header";
import { PageSkeleton } from "@/components/ui/skeleton";
import { Tag } from "@/components/ui/tag";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { formatDate, WORK_STATUS_LABEL } from "@/lib/format";
import { episodePath, workPath } from "@/lib/paths";
import { getUserId, getViewer } from "@/lib/viewer";
import {
  coverUrl,
  EPISODE_PAGE_SIZE,
  episodeAccess,
  episodeListQuery,
  completedIds,
  nextEpisode,
  parseCount,
  parseOrder,
  resumeTarget,
  startEpisode,
} from "@/lib/works";

// 메타데이터용 작품 조회. 쿠키를 읽지 않는 익명 클라이언트로 읽어 캐시한다(Cache Components).
async function getWorkMeta(slug: string) {
  "use cache";
  cacheLife("minutes");
  const { data, error } = await createPublicClient()
    .from("works")
    .select("title, logline")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function generateMetadata({ params }: PageProps<"/works/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const work = await getWorkMeta(slug);
  if (!work) return {};
  return { title: work.title, description: work.logline ?? undefined };
}

export default function WorkPage({ params, searchParams }: PageProps<"/works/[slug]">) {
  return (
    <main>
      <Suspense fallback={<PageSkeleton />}>
        <WorkDetail params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

// 표지 위 글자 가독성용 그라데이션(지시서 2장 예외). 색은 scrim 토큰에서 만든다.
const COVER_SCRIM = [
  "color-mix(in srgb, var(--color-scrim) 50%, transparent) 0%",
  "transparent 25%",
  "color-mix(in srgb, var(--color-scrim) 20%, transparent) 55%",
  "color-mix(in srgb, var(--color-scrim) 95%, transparent) 100%",
].join(", ");

async function WorkDetail({
  params,
  searchParams,
}: {
  params: PageProps<"/works/[slug]">["params"];
  searchParams: PageProps<"/works/[slug]">["searchParams"];
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const order = parseOrder(query.order);
  const count = parseCount(query.count);

  const supabase = await createClient();
  const viewerP = getViewer();
  const userIdP = getUserId();
  // notFound·조회 오류로 아래에서 먼저 끝나도 이미 시작한 이 조회의 거부가 처리되지 않은 채 남지 않게 한다(나중에 await하면 그대로 거부된다).
  viewerP.catch(() => {});
  userIdP.catch(() => {});
  // PostgREST 빌더는 then이 불릴 때 요청을 보내므로 Promise.resolve로 감싸 여기서 바로 시작한다.
  const authorP = Promise.resolve(supabase.from("author_profile").select("pen_name").maybeSingle());
  authorP.catch(() => {});
  const { data: work, error } = await supabase
    .from("works")
    .select("id, slug, title, synopsis, genres, status, cover_path")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!work) notFound();

  // RLS가 독자에게는 공개된 회차만 준다. 관리자는 RLS상 초안·예약 회차도 보이므로 독자 화면에서는
  // episode_visible과 같은 조건(공개 시각 지남, 성인 회차 아님)으로 한 번 더 거른다.
  const now = new Date().toISOString();
  const userId = await userIdP;
  // 읽은 기록은 조인으로 이 작품의 공개 회차만 걸러(회차 id를 URL에 싣지 않는다) 회차 목록과 나란히 조회한다.
  const [viewer, authorRes, episodesRes, statsRes, progressRes] = await Promise.all([
    viewerP,
    authorP,
    supabase
      .from("episodes")
      .select("id, number, title, is_prologue, publish_at")
      .eq("work_id", work.id)
      .not("publish_at", "is", null)
      .lte("publish_at", now)
      .eq("is_adult", false)
      .order("number"),
    supabase.from("work_rating_stats").select("rating_avg, rating_count").eq("work_id", work.id).maybeSingle(),
    userId
      ? supabase
          .from("reading_progress")
          .select("episode_id, progress, updated_at, episodes!inner(work_id, number, is_prologue)")
          .eq("user_id", userId)
          .eq("episodes.work_id", work.id)
          .not("episodes.publish_at", "is", null)
          .lte("episodes.publish_at", now)
          .eq("episodes.is_adult", false)
          .order("updated_at", { ascending: false })
      : null,
  ]);
  if (authorRes.error) throw authorRes.error;
  if (episodesRes.error) throw episodesRes.error;
  if (statsRes.error) throw statsRes.error;
  if (progressRes?.error) throw progressRes.error;
  const author = authorRes.data;
  const episodes = episodesRes.data;
  const stats = statsRes.data;

  const isMember = viewer.nickname !== null;
  const progressRows = isMember && progressRes ? progressRes.data : [];
  const readIds = completedIds(progressRows);
  // 최근순이므로 첫 행이 마지막으로 읽은 회차. 다 읽었으면 다음 공개 회차로 넘긴다.
  const last = progressRows[0];
  const resume = last
    ? resumeTarget(
        { episode_id: last.episode_id, number: last.episodes.number, is_prologue: last.episodes.is_prologue, progress: last.progress },
        nextEpisode(episodes, last.episodes.number),
      )
    : undefined;

  const start = startEpisode(episodes);
  const cover = coverUrl(work.cover_path, process.env.NEXT_PUBLIC_SUPABASE_URL);
  const penName = author?.pen_name;
  const statusLabel = WORK_STATUS_LABEL[work.status] ?? work.status;
  const genreStatus = [...work.genres, statusLabel].join(", ");
  const rated = stats && stats.rating_count && stats.rating_avg !== null ? stats : null;

  const listed = order === "asc" ? episodes : [...episodes].reverse();
  const visible = listed.slice(0, count);
  const otherOrder = order === "asc" ? "desc" : "asc";

  return (
    <div className="lg:px-(--space-2xl) lg:pt-(--space-2xl) lg:pb-(--space-3xl)">
      <div className="mx-auto w-full max-w-page lg:flex lg:flex-col lg:gap-(--space-3xl)">
        <div className="lg:flex lg:items-center lg:gap-(--space-2xl)">
          {/* 모바일: 표지 위에 제목·필명·장르를 올린 머리 영역 / 데스크톱: 표지만 왼쪽 */}
          <div className="relative h-95 overflow-hidden bg-scrim lg:h-110 lg:w-80 lg:shrink-0 lg:rounded-lg lg:bg-paper-3">
            {cover && (
              // 표지는 Storage 공개 주소를 그대로 쓴다(주소가 환경마다 달라 next/image 대신 img).
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} alt="" className="absolute inset-0 size-full object-cover" />
            )}
            <div
              className="absolute inset-0 lg:hidden"
              style={{ backgroundImage: `linear-gradient(180deg, ${COVER_SCRIM})` }}
              aria-hidden="true"
            />
            <div className="safe-top safe-x-2xs absolute inset-x-0 top-0 lg:hidden">
              <div className="flex items-start justify-between px-(--space-2xs) py-(--space-xs)">
                <IconLink href="/works" icon="back" label="뒤로" className="text-on-image!" />
                <ShareButton title={work.title} path={workPath(work.slug)} />
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-(--space-xs) page-x pb-(--space-lg) lg:hidden">
              <h1 className="nova-display text-on-image">{work.title}</h1>
              <div className="nova-meta text-on-image-2">
                {penName && <p>글 {penName}</p>}
                <p>{genreStatus}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-(--space-lg) page-x pt-(--space-lg) pb-(--space-lg) lg:min-w-0 lg:flex-1 lg:gap-(--space-md) lg:p-0">
            <h1 className="nova-display hidden text-ink lg:block">{work.title}</h1>
            <p className="nova-meta hidden text-ink-2 lg:block">
              {[penName && `글 ${penName}`, genreStatus].filter(Boolean).join(", ")}
            </p>
            {work.genres.length > 0 && (
              <div className="flex flex-wrap gap-(--space-xs)">
                {work.genres.map((genre) => (
                  <Tag key={genre}>{genre}</Tag>
                ))}
              </div>
            )}
            {rated && (
              <p className="flex items-center gap-(--space-2xs)">
                <Icon name="star-fill" size={18} className="text-accent" />
                <span className="nova-label text-ink">{rated.rating_avg!.toFixed(1)}</span>
                <span className="nova-meta text-ink-2">평가 {rated.rating_count}개</span>
              </p>
            )}
            {work.synopsis && <p className="nova-body text-ink-2">{work.synopsis}</p>}
            {start && (
              <div className="flex flex-col gap-(--space-xs) lg:flex-row lg:gap-(--space-sm)">
                {resume && (
                  <Link
                    href={episodePath(work.slug, resume.number)}
                    className={buttonClassName({ className: "w-full lg:w-auto" })}
                  >
                    이어 읽기
                  </Link>
                )}
                <Link
                  href={episodePath(work.slug, start.number)}
                  className={buttonClassName({
                    variant: resume ? "secondary" : "primary",
                    className: "w-full lg:w-auto",
                  })}
                >
                  {start.is_prologue ? "프롤로그부터 읽기" : "첫 화부터 읽기"}
                </Link>
              </div>
            )}
          </div>
        </div>

        <section className="flex flex-col gap-(--space-2xs) page-x pb-(--space-2xl) lg:p-0">
          <SectionHeader
            title={`회차 ${episodes.length}`}
            link={
              episodes.length > 1
                ? {
                    label: otherOrder === "desc" ? "최신 화부터" : "첫 화부터",
                    href: `${workPath(work.slug)}${episodeListQuery(otherOrder, count)}`,
                  }
                : undefined
            }
          />
          {episodes.length === 0 ? (
            <EmptyState title="아직 공개된 회차가 없어요" description="첫 회차가 올라오면 여기에서 읽을 수 있어요." />
          ) : (
            <>
              <ol>
                {visible.map((episode) => (
                  <li key={episode.id}>
                    <EpisodeRow
                      access={episodeAccess(episode, readIds)}
                      title={episode.title}
                      date={formatDate(episode.publish_at)}
                      href={episodePath(work.slug, episode.number)}
                    />
                  </li>
                ))}
              </ol>
              {listed.length > visible.length && (
                <Link
                  href={`${workPath(work.slug)}${episodeListQuery(order, count + EPISODE_PAGE_SIZE)}`}
                  scroll={false}
                  className={buttonClassName({ variant: "ghost", className: "w-full" })}
                >
                  회차 더 보기
                </Link>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
