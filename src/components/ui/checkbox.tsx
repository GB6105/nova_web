"use client";

import Link from "next/link";
import { useId, type ComponentProps } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./icon";

// Figma Checkbox (37:78). checked On/Off, [필수] 표시, '보기' 링크.
// Figma 설명: 동의 항목. 행 전체가 터치 영역(48). 선택 항목은 기본 Off.
// 체크 상태는 네이티브 input(peer)의 :checked로 칠한다. 부모가 checked/onChange로 제어할 수 있다.
type CheckboxProps = Omit<ComponentProps<"input">, "type" | "className" | "children"> & {
  label: string;
  required?: boolean;
  // '보기' 링크(약관 전문). 없으면 링크를 그리지 않는다.
  viewHref?: string;
  // 약관 전문을 새 탭으로 연다(입력 중인 폼 상태를 보존). 새 탭임을 보조 기술에도 알린다.
  viewNewTab?: boolean;
  // 일부만 선택된 상태(예: 모두 동의). 막대로 표시하고 input의 indeterminate로 알린다(aria-checked는 쓰지 않는다). 선택 상태(checked)가 아닐 때만 쓴다.
  mixed?: boolean;
  className?: string;
};

export function Checkbox({ label, required = false, viewHref, viewNewTab = false, mixed = false, id, className, ref: externalRef, ...rest }: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={cx("flex min-h-12 items-center gap-(--space-sm)", className)}>
      <label htmlFor={inputId} className="flex min-h-12 flex-1 cursor-pointer items-center gap-(--space-sm)">
        <input
          id={inputId}
          type="checkbox"
          required={required}
          ref={(el) => {
            if (el) el.indeterminate = mixed;
            // 호출하는 쪽의 ref도 함께 채운다.
            if (typeof externalRef === "function") externalRef(el);
            else if (externalRef) externalRef.current = el;
          }}
          className="peer sr-only"
          {...rest}
        />
        <span
          aria-hidden
          className={cx(
            "grid size-[22px] shrink-0 place-items-center overflow-hidden rounded-[6px] border-[1.5px] text-accent-ink",
            mixed ? "border-accent" : "border-rule",
            "peer-checked:border-accent peer-checked:bg-accent peer-checked:*:visible",
            "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
          )}
        >
          <Icon name="check" size={18} className="invisible" />
          {mixed && <span className="col-start-1 row-start-1 h-(--space-2xs) w-(--space-sm) rounded-full bg-accent" />}
        </span>
        {/* 네이티브 required가 "필수"를 읽어 주므로 보이는 표시는 보조 기술에서 숨긴다 */}
        {required && (
          <span aria-hidden className="nova-label shrink-0 text-accent">
            [필수]
          </span>
        )}
        <span className="nova-body flex-1 text-ink">{label}</span>
      </label>
      {viewHref && (
        <Link
          href={viewHref}
          aria-label={viewNewTab ? `${label} 보기 (새 탭)` : `${label} 보기`}
          {...(viewNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="nova-meta inline-flex min-h-(--size-hit) min-w-(--size-hit) shrink-0 items-center justify-end text-ink-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          보기
        </Link>
      )}
    </div>
  );
}
