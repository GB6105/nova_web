import type { ReactNode } from "react";

// Figma Notice (39:178). 짧은 안내(탈퇴 고지, 피드백 안내 등). 장식 없이 바탕색만.
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="w-full rounded-md bg-paper-2 px-(--space-md) py-(--space-sm)">
      <p className="nova-meta text-ink-2">{children}</p>
    </div>
  );
}
