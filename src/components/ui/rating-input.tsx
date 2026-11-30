"use client";

import { useId, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { Button } from "./button";
import { Icon } from "./icon";

// Figma RatingInput (39:177). 별 하나 48 터치 영역. 고른 뒤 "N점으로 남기기" 버튼으로 확정(수정 불가).
// 별은 숨긴 네이티브 radio + label이라 화살표 키 이동·선택을 브라우저가 처리한다.
// 저장은 onConfirm으로 열어 두고 화면 단계에서 연결한다. 저장이 끝나면 부모가 disabled로 잠근다.
type RatingInputProps = {
  // 제어: 부모가 점수를 쥘 때. 비제어: defaultValue만 주면 컴포넌트가 쥔다.
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  onConfirm?: (value: number) => void | Promise<void>;
  disabled?: boolean;
};

const STARS = [1, 2, 3, 4, 5] as const;

export function RatingInput({ value, defaultValue = 0, onChange, onConfirm, disabled = false }: RatingInputProps) {
  const name = useId();
  const [inner, setInner] = useState(defaultValue);
  const [pending, setPending] = useState(false);
  // 다시 렌더되기 전에 두 번 눌러도 확정이 한 번만 가도록 동기 플래그를 둔다.
  const busy = useRef(false);
  const current = value ?? inner;
  const locked = disabled || pending;

  function select(next: number) {
    if (value === undefined) setInner(next);
    onChange?.(next);
  }

  async function confirm() {
    if (locked || busy.current || current === 0) return;
    busy.current = true;
    setPending(true);
    try {
      await onConfirm?.(current);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <fieldset disabled={locked} className="flex flex-col items-start gap-(--space-md)">
      <legend className="sr-only">평점</legend>
      <div className="flex">
        {STARS.map((n) => (
          <label
            key={n}
            className={cx(
              "flex size-(--size-control) items-center justify-center",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
              n <= current ? "text-accent" : "text-ink-2",
              locked ? "cursor-not-allowed" : "cursor-pointer",
            )}
          >
            <input
              type="radio"
              name={name}
              value={n}
              checked={current === n}
              onChange={() => select(n)}
              aria-label={`${n}점`}
              className="sr-only"
            />
            <Icon name={n <= current ? "star-fill" : "star"} size={28} />
          </label>
        ))}
      </div>
      <Button variant="primary" disabled={locked || current === 0} onClick={confirm}>
        {current === 0 ? "별점을 골라 주세요" : `${current}점으로 남기기`}
      </Button>
    </fieldset>
  );
}
