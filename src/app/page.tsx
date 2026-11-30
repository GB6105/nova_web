import { Suspense } from "react";
import Link from "next/link";
import { CatalogCard } from "@/components/catalog-card";
import { MobileTopBar } from "@/components/site-chrome";
import { buttonClassName } from "@/components/ui/button";
import { ContinueCard } from "@/components/ui/continue-card";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeader } from "@/components/ui/section-header";
import { loadCatalog } from "@/lib/explore";
import { episodePath, workPath } from "@/lib/paths";
import { progressPercent } from "@/lib/works";

export default function HomePage() {
  return (
    <>
      <MobileTopBar />
      <main className="page-x">
        <div className="mx-auto w-full max-w-page pt-(--space-2xs) pb-(--space-2xl) lg:pt-(--space-2xl) lg:pb-(--space-3xl)">
          <Suspense fallback={<HomeSkeleton />}>
            <Home />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function Home() {
  const { viewer, works, author, resume } = await loadCatalog();
  const [featured, ...rest] = works;

  if (!featured) {
    return (
      <EmptyState title="아직 공개된 작품이 없어요" description="곧 새로운 이야기가 올라와요." />
    );
  }

  // 홈 맨 위 이어보기: 회원이 가장 최근에 읽은 회차
  let latest: { workId: string; updatedAt: string } | undefined;
  for (const [workId, r] of resume) {
    if (!latest || r.updatedAt > latest.updatedAt) latest = { workId, updatedAt: r.updatedAt };
  }
  const latestWork = latest && works.find((w) => w.id === latest.workId);
  const latestResume = latest && resume.get(latest.workId);

  const featuredResume = resume.get(featured.id);
  const readHref = featuredResume
    ? episodePath(featured.slug, featuredResume.episodeNumber)
    : featured.startEpisodeNumber !== undefined
      ? episodePath(featured.slug, featured.startEpisodeNumber)
      : undefined;
  const isMember = viewer.nickname !== null;

  return (
    <div className="flex flex-col gap-(--space-xl) lg:gap-(--space-3xl)">
      {latestWork && latestResume && (
        <ContinueCard
          title={`${latestWork.title} ${latestResume.isPrologue ? "프롤로그" : `${latestResume.episodeNumber}화`}`}
          progress={progressPercent(latestResume.progress)}
          coverUrl={latestWork.coverUrl}
          href={episodePath(latestWork.slug, latestResume.episodeNumber)}
        />
      )}

      <section className="flex flex-col gap-(--space-md) lg:flex-row lg:items-center lg:gap-(--space-2xl)">
        <div className="h-75 w-full shrink-0 overflow-hidden rounded-lg bg-paper-3 lg:h-140 lg:w-120">
          {featured.coverUrl && (
            // 표지는 Storage 공개 주소를 그대로 쓴다(주소가 환경마다 달라 next/image 대신 img).
            // eslint-disable-next-line @next/next/no-img-element
            <img src={featured.coverUrl} alt="" className="size-full object-cover" />
          )}
        </div>
        <div className="flex flex-col gap-(--space-md) lg:min-w-0 lg:flex-1 lg:gap-(--space-lg)">
          <div className="flex flex-col gap-(--space-xs)">
            <h1 className="nova-display text-ink">
              <Link href={workPath(featured.slug)}>{featured.title}</Link>
            </h1>
            {featured.logline && <p className="nova-quote text-ink">“{featured.logline}”</p>}
          </div>
          {readHref && (
            <Link href={readHref} className={buttonClassName({ className: "w-full lg:w-fit" })}>
              {featuredResume ? "이어 읽기" : "프롤로그 읽기"}
            </Link>
          )}
          {author && (
            // 작가 블록은 Figma에서 모바일 비회원(A1)과 데스크톱에만 있다.
            <div
              className={`mt-(--space-sm) flex-col gap-(--space-2xs) lg:mt-0 lg:flex ${isMember ? "hidden" : "flex"}`}
            >
              <p className="nova-item text-ink">
                <span className="hidden lg:inline">글 </span>
                {author.pen_name}
              </p>
              {author.bio && <p className="nova-meta text-ink-2">{author.bio}</p>}
            </div>
          )}
        </div>
      </section>

      {rest.length > 0 && (
        <section className="flex flex-col gap-(--space-md)">
          <SectionHeader title="연재 중인 작품" link={{ label: "전체 보기", href: "/works" }} />
          <div className="flex flex-col gap-(--space-md) lg:hidden">
            <CatalogCard work={rest[0]} />
            {rest.length > 1 && (
              <div className="grid grid-cols-2 gap-(--space-sm)">
                {rest.slice(1).map((work) => (
                  <CatalogCard key={work.id} work={work} type="half" />
                ))}
              </div>
            )}
          </div>
          <div className="hidden lg:grid lg:grid-cols-3 lg:gap-x-(--space-lg) lg:gap-y-(--space-xl)">
            {rest.map((work) => (
              <CatalogCard key={work.id} work={work} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-(--space-md)" aria-hidden="true">
      <div className="h-75 animate-pulse rounded-lg bg-paper-3 lg:h-140" />
      <div className="h-24 animate-pulse rounded-lg bg-paper-2" />
    </div>
  );
}
