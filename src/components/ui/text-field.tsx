import { useId, type ComponentProps } from "react";
import { cx } from "@/lib/cx";

// Figma TextField (37:63). State=Default/Focus/Error/Disabled.
// Figma 설명: 입력 글자 16px(iOS 자동 확대 방지). 포커스는 남색 2px, 오류는 위험색 테두리와 도움말. 높이 52.
// Focus는 CSS(focus-within), Error는 error prop(aria-invalid), Disabled는 네이티브 disabled로 표현한다.
type TextFieldProps = Omit<ComponentProps<"input">, "className"> & {
  label: string;
  help?: string;
  // 도움말이 입력에 따라 바뀌는 경우(검사 결과) 보조 기술이 변경을 읽도록 한다.
  helpLive?: boolean;
  // 검사 중이라 도움말이 곧 바뀔 때. 켜 두면 보조 기술이 중간 문구를 읽지 않고 결과만 읽는다.
  helpBusy?: boolean;
  error?: boolean;
  className?: string;
};

export function TextField({ label, help, helpLive = false, helpBusy = false, error = false, disabled, id, className, ...rest }: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const helpId = help ? `${inputId}-help` : undefined;
  return (
    <div className={cx("flex w-full flex-col gap-(--space-xs)", className)}>
      <label htmlFor={inputId} className="nova-label text-ink">
        {label}
      </label>
      <div
        className={cx(
          "flex h-13 items-center rounded-md border px-(--space-md)",
          disabled
            ? "border-rule bg-paper-3"
            : error
              ? "border-danger bg-paper-2 shadow-[inset_0_0_0_1px_var(--color-danger)]"
              : "border-rule bg-paper-2 focus-within:border-accent focus-within:shadow-[inset_0_0_0_1px_var(--color-accent)]",
        )}
      >
        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={error || undefined}
          aria-describedby={helpId}
          className="nova-body min-w-0 flex-1 self-stretch bg-transparent text-ink outline-none placeholder:text-ink-2 disabled:cursor-not-allowed disabled:text-ink-2"
          {...rest}
        />
      </div>
      {help && (
        <p id={helpId} aria-live={helpLive ? "polite" : undefined} aria-busy={helpLive && helpBusy ? true : undefined} className={cx("nova-meta", error ? "text-danger" : "text-ink-2")}>
          {help}
        </p>
      )}
    </div>
  );
}
