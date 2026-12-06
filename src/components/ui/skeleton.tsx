import { cx } from "@/lib/cx";

// Figma F3 로딩 스켈레톤. 자리만 잡는 블록이라 보조 기술에는 숨기고, 움직임 줄이기 설정에서는 깜빡이지 않는다.
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cx("bg-paper-3 motion-safe:animate-pulse", className)} />;
}

// Figma F3(48:836) 본문 영역: 큰 블록 + 제목·두 줄 + 버튼 + 카드. 화면 틀(상단바·헤더)은 포함하지 않는다.
// 상태 안내(role=status)는 한 번만 읽히도록 바깥에서 한 번만 둔다.
export function PageSkeleton() {
  return (
    <div role="status" className="mx-auto flex w-full max-w-read flex-col gap-(--space-lg) page-x pt-(--space-2xs) pb-(--space-2xl)">
      <span className="sr-only">불러오는 중이에요</span>
      <Skeleton className="h-75 rounded-lg" />
      <div className="flex flex-col gap-(--space-xs)">
        <Skeleton className="h-7 rounded-sm" />
        <Skeleton className="h-4 rounded-sm" />
        <Skeleton className="h-4 rounded-sm" />
      </div>
      <Skeleton className="h-(--size-control) rounded-full" />
      <Skeleton className="h-30 rounded-md" />
    </div>
  );
}
