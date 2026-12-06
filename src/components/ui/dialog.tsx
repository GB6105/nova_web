"use client";

import { useEffect, useId, useRef } from "react";
import { Button } from "./button";

// Figma Dialog (39:190). 확인 대화상자(탈퇴, 삭제 등 되돌릴 수 없는 행동). 버튼 라벨은 prop으로 바꾼다.
// 네이티브 <dialog>.showModal()을 써서 포커스 가두기·Esc 닫기를 브라우저에 맡긴다.
// open은 부모가 쥐고, Esc 등으로 브라우저가 직접 닫았을 때만 onClose가 불린다(open이 아직 true인 경우).
// 부모가 open을 false로 바꿔 닫으면 close 이벤트가 나도 onClose를 다시 부르지 않는다.
// 부모는 onClose·onCancel·onConfirm에서 open을 false로 바꾼다.
type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  body: string;
  cancel?: string;
  confirm?: string;
  onCancel?: () => void;
  onConfirm?: () => void;
  pending?: boolean;
  error?: string | null;
};

export function Dialog({ open, onClose, title, body, cancel = "취소", confirm = "확인", onCancel, onConfirm, pending = false, error }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        if (pending) event.preventDefault();
      }}
      // Chrome은 사용자 조작 없이 반복되는 두 번째 Esc의 cancel을 취소할 수 없게 보낸다. keydown에서 먼저 막는다.
      onKeyDown={(event) => {
        if (pending && event.key === "Escape") event.preventDefault();
      }}
      onClose={() => {
        if (!open) return;
        // 그래도 요청 중에 닫혔다면 창을 다시 열어 부모 상태(열림)와 맞춘다.
        if (pending) ref.current?.showModal();
        else onClose();
      }}
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      aria-busy={pending || undefined}
      className="m-auto w-[calc(100%-2*var(--space-md))] max-w-78 flex-col gap-(--space-sm) rounded-lg bg-paper px-(--space-xl) pt-(--space-xl) pb-(--space-lg) text-ink shadow-dialog backdrop:bg-scrim/60 open:flex"
    >
      <h2 id={titleId} className="nova-title">
        {title}
      </h2>
      <p id={bodyId} className="nova-body text-ink-2">
        {body}
      </p>
      <p role="alert" className="nova-meta text-danger empty:hidden">{error}</p>
      <div className="flex justify-end gap-(--space-xs) pt-(--space-xs)">
        <Button variant="ghost" aria-disabled={pending || undefined} onClick={() => { if (!pending) (onCancel ?? onClose)(); }}>
          {cancel}
        </Button>
        <Button variant="primary" aria-disabled={pending || undefined} onClick={() => { if (!pending) onConfirm?.(); }}>
          {confirm}
        </Button>
      </div>
    </dialog>
  );
}
