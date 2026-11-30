import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

// Figma Tag (36:120). Style=Neutral/Outline. 장르 태그(neutral), 베스트·작가 배지(outline).
export type TagStyle = "neutral" | "outline";

export function Tag({ style = "neutral", className, children }: { style?: TagStyle; className?: string; children: ReactNode }) {
  return (
    <span
      className={cx(
        "inline-flex items-start rounded-full px-(--space-sm) py-(--space-2xs) nova-meta whitespace-nowrap",
        style === "outline" ? "border border-accent text-accent" : "bg-paper-3 text-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}
