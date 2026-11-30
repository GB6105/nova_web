"use client";

import { useId, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { Button } from "./button";
import { Icon } from "./icon";

// Figma RatingInput (39:177). 별 하나 48 터치 영역. 고른 뒤 "N점으로 남기기" 버튼으로 확정(수정 불가).
// 별은 숨긴 네이티브 radio + label이라 화살표 키 이동·선택을 브라우저가 처리한다.
// 저장은 onConfirm으로 열어 두고 화면 단계에서 연결한다. 저장이 끝나면 부모가 disabled로 잠근다.
// onConfirm은 실패 표시를 스스로 맡는다(여기서는 오류를 삼켜 다시 시도할 수 있게만 한다).
// 저장 중에는 버튼을 aria-disabled로만 잠가 포커스가 버튼에 남게 한다.
type RatingInputProps = {
  // 제어: 부모가 점수를 쥘 때. 비제어: defaultValue만 주면 컴포넌트가 쥔다.
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  onConfirm?: (value: number) => void | Promise<void>;
  disabled?: boolean;
  // 이미 남긴 평점을 보여 줄 때: 버튼을 감추고 별을 잠근다(수정 불가).
  confirmed?: boolean;
};

const STARS = [1, 2, 3, 4, 5] as const;

export function RatingInput({ value, defaultValue = 0, onChange, onConfirm, disabled = false, confirmed = false }: RatingInputProps) {
  const name = useId();
  const [inner, setInner] = useState(defaultValue);
  const [pending, setPending] = useState(false);
  // 다시 렌더되기 전에 두 번 눌러도 확정이 한 번만 가도록 동기 플래그를 둔다.
  const busy = useRef(false);
  const current = value ?? inner;

  function select(next: number) {
    if (value === undefined) setInner(next);
    onChange?.(next);
  }

  async function confirm() {
    if (disabled || busy.current || current === 0) return;
    busy.current = true;
    setPending(true);
    try {
      await onConfirm?.(current);
    } catch {
      // onConfirm이 오류를 화면에 알린다. 처리되지 않은 Promise 오류만 막는다.
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <fieldset disabled={disabled || confirmed} className="flex flex-col items-start gap-(--space-md)">
      <legend className="sr-only">평점</legend>
      <div className="flex">
        {STARS.map((n) => (
          <label
            key={n}
            className={cx(
              "flex size-(--size-control) items-center justify-center",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
              n <= current ? "text-accent" : "text-ink-2",
              disabled || confirmed ? "cursor-not-allowed" : "cursor-pointer",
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
      {!confirmed && (
        <Button variant="primary" disabled={disabled || current === 0} aria-disabled={pending || undefined} onClick={confirm}>
          {current === 0 ? "별점을 골라 주세요" : `${current}점으로 남기기`}
        </Button>
      )}
    </fieldset>
  );
}
