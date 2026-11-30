"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Figma Sheet/Grabber (39:203) 기반 BottomSheet. 모바일 전용(1024 이상에서는 화면 쪽에서 Dialog·Popover로 바꾼다).
// 네이티브 <dialog>.showModal()로 포커스 가두기·Esc(안드로이드 뒤로가기) 닫기를 브라우저에 맡기고,
// 어두운 배경을 누르면 닫는다. 하단 안전 영역(safe-bottom)을 처리한다.
type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  // 보조 기술용 이름. 시트에 보이는 제목은 children 안에서 직접 그린다.
  label: string;
  // 시트 안의 제목 요소 id. 주면 aria-label 대신 그 제목이 이름이 된다(데스크톱 대화상자와 같은 이름).
  labelledBy?: string;
  children: ReactNode;
};

export function BottomSheet({ open, onClose, label, labelledBy, children }: BottomSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      // 부모가 open을 false로 바꿔 닫은 경우에는 onClose를 다시 부르지 않는다(Esc·뒤로가기만 해당).
      onClose={() => {
        if (open) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-0 mt-auto max-h-[85dvh] w-full max-w-none flex-col overflow-y-auto rounded-t-lg bg-paper text-ink dark:bg-paper-2 backdrop:bg-scrim/60 open:flex"
    >
      <div className="safe-bottom flex flex-col px-(--space-md)">
        <div className="flex h-5 items-center justify-center" aria-hidden>
          <div className="h-1 w-9 rounded-full bg-rule" />
        </div>
        {children}
      </div>
    </dialog>
  );
}
