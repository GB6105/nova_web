import { useId, type ComponentProps } from "react";
import { cx } from "@/lib/cx";

// Figma ToggleRow (37:91). on, label, description.
// Figma 설명: 켜고 끄는 설정(메일 수신, 다크 모드). 행 전체가 터치 영역.
// 네이티브 checkbox(role="switch")를 쓰므로 checked/onChange로 부모가 제어하고, 켜짐은 aria-checked로도 전달된다.
type ToggleRowProps = Omit<ComponentProps<"input">, "type" | "role" | "className" | "children"> & {
  label: string;
  description?: string;
  className?: string;
};

export function ToggleRow({ label, description, id, checked, defaultChecked, className, ...rest }: ToggleRowProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const descId = description ? `${inputId}-desc` : undefined;
  return (
    <label
      htmlFor={inputId}
      className={cx("flex min-h-(--size-hit) cursor-pointer items-center gap-(--space-sm) py-(--space-sm)", className)}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="nova-body text-ink">{label}</span>
        {description && (
          <span id={descId} className="nova-meta text-ink-2">
            {description}
          </span>
        )}
      </span>
      <input
        id={inputId}
        type="checkbox"
        role="switch"
        checked={checked}
        defaultChecked={defaultChecked}
        aria-checked={checked}
        aria-describedby={descId}
        className="peer sr-only"
        {...rest}
      />
      <span
        aria-hidden
        className={cx(
          "relative h-7 w-12 shrink-0 rounded-full border border-rule bg-paper-3 transition-colors",
          "after:absolute after:top-0.5 after:left-0.5 after:size-6 after:rounded-full after:bg-paper after:shadow-sm after:transition-transform",
          "peer-checked:border-accent peer-checked:bg-accent peer-checked:after:translate-x-5 peer-checked:after:bg-accent-ink",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
        )}
      />
    </label>
  );
}
