"use client";

import { useState } from "react";
import { cx } from "@/lib/cx";
import { Button } from "./button";
import { Icon } from "./icon";

// Figma RatingInput (39:177). 별 하나 48 터치 영역. 고른 뒤 "N점으로 남기기" 버튼으로 확정(수정 불가).
// 확정은 onConfirm 콜백으로 열어 두고, 저장은 화면 단계에서 연결한다. 확정 후에는 disabled로 잠근다.
type RatingInputProps = {
  value?: number;
  onChange?: (value: number) => void;
  onConfirm?: (value: number) => void;
  disabled?: boolean;
};

export function RatingInput({ value = 0, onChange, onConfirm, disabled = false }: RatingInputProps) {
  const [selected, setSelected] = useState(value);

  function select(next: number) {
    setSelected(next);
    onChange?.(next);
  }

  return (
    <div className="flex flex-col items-start gap-(--space-md)">
      <div role="radiogroup" aria-label="평점" className="flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={selected === n}
            aria-label={`${n}점`}
            disabled={disabled}
            onClick={() => select(n)}
            className={cx(
              "flex size-12 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              n <= selected ? "text-accent" : "text-ink-2",
              disabled && "cursor-not-allowed",
            )}
          >
            {/* Figma 별은 28px, Icon은 20·24만 지원하므로 크기를 덮어쓴다 */}
            <Icon name={n <= selected ? "star-fill" : "star"} size={28} />
          </button>
        ))}
      </div>
      <Button
        variant="primary"
        disabled={disabled || selected === 0}
        onClick={() => onConfirm?.(selected)}
      >
        {selected === 0 ? "별점을 골라 주세요" : `${selected}점으로 남기기`}
      </Button>
    </div>
  );
}
