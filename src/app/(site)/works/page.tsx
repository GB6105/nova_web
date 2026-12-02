import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogCard } from "@/components/catalog-card";
import { MobileTopBar } from "@/components/site-chrome";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { loadWorks } from "@/lib/explore";

export const metadata: Metadata = { title: "작품 전체" };

export default function WorksPage() {
  return (
    <>
      <MobileTopBar type="back" title="작품 전체" backHref="/" />
      <main className="page-x">
        <div className="mx-auto w-full max-w-page pt-(--space-lg) pb-(--space-2xl) lg:pt-(--space-2xl) lg:pb-(--space-3xl)">
          <h1 className="nova-display mb-(--space-lg) hidden text-ink lg:block">작품 전체</h1>
          <Suspense fallback={<Skeleton className="h-48 rounded-lg" />}>
            <WorkList />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function WorkList() {
  const works = await loadWorks();
  if (works.length === 0) {
    return <EmptyState title="아직 공개된 작품이 없어요" description="곧 새로운 이야기가 올라와요." />;
  }
  return (
    <div className="flex flex-col gap-(--space-md) lg:gap-(--space-lg)">
      {/* 정렬 기준이 최신 연재순 하나뿐이라 드롭다운 없이 글자만 보인다. */}
      <div className="flex h-(--size-hit) items-center justify-between lg:h-5">
        <p className="nova-meta text-ink-2">작품 {works.length}</p>
        <p className="nova-label text-ink">최신 연재순</p>
      </div>
      <div className="flex flex-col gap-(--space-md) lg:grid lg:grid-cols-3 lg:gap-x-(--space-lg) lg:gap-y-(--space-xl)">
        {works.map((work) => (
          <CatalogCard key={work.id} work={work} />
        ))}
      </div>
    </div>
  );
}
