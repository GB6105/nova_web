import type { ReactNode } from "react";
import { Icon } from "./icon";

// Figma EmptyState (39:180). 무엇이 들어올 자리인지와 채우는 행동 하나.
// action에는 Button(variant="secondary") 같은 요소를 넘긴다.
type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex w-full flex-col items-center gap-(--space-sm) px-(--space-md) py-(--space-2xl) text-center">
      {/* Figma 아이콘은 32px, Icon은 20·24만 지원하므로 크기를 덮어쓴다 */}
      <Icon name="book" size={32} className="text-ink-2" />
      <p className="nova-item text-ink">{title}</p>
      <p className="nova-meta text-ink-2">{description}</p>
      {action}
    </div>
  );
}
