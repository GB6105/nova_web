import { useId, type ComponentProps } from "react";
import { cx } from "@/lib/cx";

// Figma TextArea (37:64). Figma 설명: 여러 줄 입력. 피드백·댓글 작성. 높이 120.
// Figma에는 라벨이 없으므로 aria-label 또는 aria-labelledby 중 하나를 반드시 받는다(placeholder는 이름이 아님).
// help는 입력창 아래 도움말·오류 문구이고 aria-describedby로 연결한다.
type TextAreaBase = Omit<ComponentProps<"textarea">, "className" | "aria-label" | "aria-labelledby"> & {
  error?: boolean;
  help?: string;
  className?: string;
};
type TextAreaProps = TextAreaBase &
  ({ "aria-label": string; "aria-labelledby"?: never } | { "aria-labelledby": string; "aria-label"?: never });

export function TextArea({ error = false, help, disabled, className, id, ...rest }: TextAreaProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const helpId = help ? `${inputId}-help` : undefined;
  const field = (
    <textarea
      id={inputId}
      disabled={disabled}
      aria-invalid={error || undefined}
      aria-describedby={helpId}
      className={cx(
        "nova-body block h-30 w-full resize-none rounded-md border px-(--space-md) py-(--space-sm) text-ink placeholder:text-ink-2",
        "outline-none disabled:cursor-not-allowed disabled:bg-paper-3 disabled:text-ink-2",
        error
          ? "border-danger bg-paper-2 shadow-[inset_0_0_0_1px_var(--color-danger)]"
          : "border-rule bg-paper-2 focus:border-accent focus:shadow-[inset_0_0_0_1px_var(--color-accent)]",
        className,
      )}
      {...rest}
    />
  );
  if (!help) return field;
  return (
    <div className="flex flex-col gap-(--space-xs)">
      {field}
      <p id={helpId} className={cx("nova-meta", error ? "text-danger" : "text-ink-2")}>
        {help}
      </p>
    </div>
  );
}
