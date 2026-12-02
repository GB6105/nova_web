import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

// Figma Admin/TableRow (40:79). type=header/row. 4열 + 행동(action 슬롯). 데이터 화면은 카드보다 표.
// 부모에 role="table"을 두고 쓴다. 행동 칸 너비는 내용에 따르므로 header에도 같은 action 자리를 비워 둔다.
type TableRowProps = {
  type?: "header" | "row";
  cells: [string, string, string, string];
  action?: ReactNode;
};

export function TableRow({ type = "row", cells, action }: TableRowProps) {
  const header = type === "header";
  return (
    <div
      role="row"
      className={cx(
        "flex w-full items-center gap-(--space-md) border-b border-rule px-(--space-md)",
        header ? "h-10 bg-paper-2 nova-label text-ink-2" : "h-13 nova-body text-ink",
      )}
    >
      {cells.map((cell, i) => (
        <div key={i} role={header ? "columnheader" : "cell"} title={cell} className="min-w-0 flex-1 truncate">
          {cell}
        </div>
      ))}
      <div role={header ? "columnheader" : "cell"} className="nova-label w-22 shrink-0 text-right text-accent">
        {action}
      </div>
    </div>
  );
}
