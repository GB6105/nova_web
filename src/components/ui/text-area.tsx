import { useId, type ComponentProps } from "react";
import { cx } from "@/lib/cx";

// Figma TextArea (37:64). Figma 설명: 여러 줄 입력. 피드백·댓글 작성. 높이 120.
// Figma에는 라벨이 없으므로 보이는 라벨 대신 aria-label을 받는다(없으면 placeholder만 있어 접근성이 낮아짐).
type TextAreaProps = Omit<ComponentProps<"textarea">, "className"> & {
  error?: boolean;
  className?: string;
};

export function TextArea({ error = false, disabled, className, id, ...rest }: TextAreaProps) {
  const autoId = useId();
  return (
    <textarea
      id={id ?? autoId}
      disabled={disabled}
      aria-invalid={error || undefined}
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
}
