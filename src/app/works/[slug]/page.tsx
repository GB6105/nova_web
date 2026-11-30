import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareButton } from "@/components/share-button";
import { buttonClassName } from "@/components/ui/button";
import { EpisodeRow } from "@/components/ui/episode-row";
import { Icon } from "@/components/ui/icon";
import { IconLink } from "@/components/ui/icon-button";
import { SectionHeader } from "@/components/ui/section-header";
import { Tag } from "@/components/ui/tag";
import { createClient } from "@/lib/supabase/server";
import { formatDate, WORK_STATUS_LABEL } from "@/lib/format";
import { episodePath, workPath } from "@/lib/paths";
import { getViewer } from "@/lib/viewer";
import {
  coverUrl,
  EPISODE_PAGE_SIZE,
  episodeAccess,
  episodeListQuery,
  latestProgress,
  parseCount,
  parseOrder,
  startEpisode,
} from "@/lib/works";

export default function WorkPage({ params, searchParams }: PageProps<"/works/[slug]">) {
  return (
    <main>
      <Suspense fallback={<div className="h-95 animate-pulse bg-paper-3" aria-hidden="true" />}>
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
  const [{ data: work, error }, viewer, { data: author, error: authorError }] = await Promise.all([
    supabase
      .from("works")
      .select("id, slug, title, synopsis, genres, status, cover_path")
      .eq("slug", slug)
      .maybeSingle(),
    getViewer(),
    supabase.from("author_profile").select("pen_name").maybeSingle(),
  ]);
  if (error) throw error;
  if (authorError) throw authorError;
  if (!work) notFound();

  // RLS가 독자에게는 공개된 회차만 준다. 관리자는 RLS상 초안·예약 회차도 보이므로 독자 화면에서는
  // episode_visible과 같은 조건(공개 시각 지남, 성인 회차 아님)으로 한 번 더 거른다.
  const [episodesRes, statsRes] = await Promise.all([
    supabase
      .from("episodes")
      .select("id, number, title, is_prologue, publish_at")
      .eq("work_id", work.id)
      .not("publish_at", "is", null)
      .lte("publish_at", new Date().toISOString())
      .eq("is_adult", false)
      .order("number"),
    supabase
      .from("work_rating_stats")
      .select("rating_avg, rating_count")
      .eq("work_id", work.id)
      .maybeSingle(),
  ]);
  if (episodesRes.error) throw episodesRes.error;
  if (statsRes.error) throw statsRes.error;
  const episodes = episodesRes.data;
  const stats = statsRes.data;

  const isMember = viewer.nickname !== null;
  let readIds = new Set<string>();
  let resume: { episodeNumber: number } | undefined;
  if (isMember && viewer.userId && episodes.length > 0) {
    const { data: rows, error: progressError } = await supabase
      .from("reading_progress")
      .select("episode_id, progress, updated_at")
      .eq("user_id", viewer.userId)
      .in(
        "episode_id",
        episodes.map((e) => e.id),
      );
    if (progressError) throw progressError;
    readIds = new Set(rows.map((r) => r.episode_id));
    const best = latestProgress(rows, readIds);
    const bestEpisode = best && episodes.find((e) => e.id === best.episode_id);
    if (bestEpisode) resume = { episodeNumber: bestEpisode.number };
  }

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
            <div className="safe-top absolute inset-x-0 top-0 lg:hidden">
              <div className="flex items-start justify-between p-(--space-xs)">
                <IconLink href="/works" icon="back" label="뒤로" className="text-on-image!" />
                <ShareButton title={work.title} />
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-(--space-xs) px-(--space-md) pb-(--space-lg) lg:hidden">
              <h1 className="nova-display text-on-image">{work.title}</h1>
              <div className="nova-meta text-on-image-2">
                {penName && <p>글 {penName}</p>}
                <p>{genreStatus}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-(--space-lg) px-(--space-md) pt-(--space-lg) pb-(--space-lg) lg:min-w-0 lg:flex-1 lg:gap-(--space-md) lg:p-0">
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
                    href={episodePath(work.slug, resume.episodeNumber)}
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

        <section className="flex flex-col gap-(--space-2xs) px-(--space-md) pb-(--space-2xl) lg:p-0">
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
            <p className="nova-body py-(--space-md) text-ink-2">아직 공개된 회차가 없어요.</p>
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
