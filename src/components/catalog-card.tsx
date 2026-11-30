import { WorkCard } from "@/components/ui/work-card";
import type { CatalogWork } from "@/lib/explore";
import { workPath } from "@/lib/paths";

// 홈·작품 전체 목록의 작품 카드. 표지 주소가 없으면 표지 없는 모양이 된다.
export function CatalogCard({ work, type = "feature" }: { work: CatalogWork; type?: "feature" | "half" }) {
  return (
    <WorkCard
      type={type}
      coverUrl={work.coverUrl}
      title={work.title}
      logline={work.logline ?? undefined}
      meta={work.meta}
      href={workPath(work.slug)}
    />
  );
}
