"use client";

import { usePathname, useRouter } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { SORT_LABEL, type CommentSort } from "@/lib/comments";

// 댓글 정렬(좋아요순·최신순). Figma의 '좋아요순 ⌄' 모양을 네이티브 select로 구현해 키보드·보조 기술이 그대로 동작한다.
// 선택하면 주소의 ?sort=를 바꿔 서버 화면을 다시 그린다.
export function CommentSortSelect({ value }: { value: CommentSort }) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <label className="relative inline-flex min-h-(--size-hit) items-center">
      <span className="sr-only">정렬</span>
      <select
        value={value}
        onChange={(e) => router.replace(`${pathname}?sort=${e.target.value}`, { scroll: false })}
        className="nova-body font-medium min-h-(--size-hit) cursor-pointer appearance-none bg-transparent pr-(--space-xl) pl-(--space-xs) text-right text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {(Object.keys(SORT_LABEL) as CommentSort[]).map((key) => (
          <option key={key} value={key}>
            {SORT_LABEL[key]}
          </option>
        ))}
      </select>
      <Icon name="chevron-down" size={18} className="pointer-events-none absolute right-(--space-2xs) text-ink" />
    </label>
  );
}
