import type { ReactNode } from "react";

// Figma Admin/PageHeader (40:58). 관리자 화면 머리. 주 행동 하나(action 슬롯, 보통 Button primary).
type PageHeaderProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <header className="flex min-h-16 w-full items-center justify-between gap-(--space-md)">
      <div className="flex flex-col gap-(--space-2xs)">
        <h1 className="nova-section text-ink">{title}</h1>
        {description && <p className="nova-meta text-ink-2">{description}</p>}
      </div>
      {action}
    </header>
  );
}
