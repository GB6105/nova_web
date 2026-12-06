import type { ReactNode } from "react";
import { Icon } from "./icon";

// Figma EmptyState (39:180). 무엇이 들어올 자리인지와 채우는 행동 하나.
// action에는 Button(variant="secondary") 같은 요소를 넘긴다.
type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
  // 화면에 제목이 따로 없는 오류·404 화면에서는 "h1"로 둔다.
  titleAs?: "p" | "h1";
};

export function EmptyState({ title, description, action, titleAs: Title = "p" }: EmptyStateProps) {
  return (
    <div className="flex w-full flex-col items-center gap-(--space-sm) px-(--space-md) py-(--space-2xl) text-center">
      <Icon name="book" size={32} className="text-ink-2" />
      <Title className="nova-item text-ink">{title}</Title>
      <p className="nova-meta text-ink-2">{description}</p>
      {action}
    </div>
  );
}
