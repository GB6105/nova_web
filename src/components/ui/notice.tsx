import type { ReactNode } from "react";

// Figma Notice (39:178). 짧은 안내(탈퇴 고지, 피드백 안내 등). 장식 없이 바탕색만.
// action은 오른쪽 끝 버튼(예: 닫기). 없으면 글자만 보인다.
export function Notice({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex w-full items-center gap-(--space-xs) rounded-md bg-paper-2 py-(--space-sm) pl-(--space-md) pr-(--space-md) has-[button]:py-0 has-[button]:pr-(--space-2xs)">
      <p className="nova-meta min-w-0 flex-1 text-ink-2">{children}</p>
      {action}
    </div>
  );
}
