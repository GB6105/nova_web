"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog } from "@/components/ui/dialog";
import { Notice } from "@/components/ui/notice";
import { encodeFlash, FLASH_KEY } from "@/lib/flash";
import { withdrawAccount } from "./actions";

const DONE_MESSAGE = "탈퇴했어요. 그동안 함께해 주셔서 고마워요.";
const ALREADY_MESSAGE = "이미 탈퇴한 계정이에요.";

// 회원 탈퇴(Figma E4 안내 → E5 확인). 안내를 확인하고 체크해야 '탈퇴하기'가 열리고, Dialog로 한 번 더 확인한다.
// 요청이 겹치지 않도록 ref 플래그로 막는다. 성공하면 홈으로 보내고 탈퇴 완료 안내를 한 번 보인다.
export function WithdrawForm() {
  const [checked, setChecked] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const openerRef = useRef<HTMLButtonElement>(null);
  const wasConfirming = useRef(false);

  // 확인 창을 닫으면(취소·Esc·실패) 포커스를 '탈퇴하기' 버튼으로 돌려준다.
  useEffect(() => {
    if (wasConfirming.current && !confirming) openerRef.current?.focus();
    wasConfirming.current = confirming;
  }, [confirming]);

  async function withdraw() {
    if (busy.current) return;
    busy.current = true;
    setSubmitting(true);
    setError(null);
    let outcome;
    try {
      outcome = await withdrawAccount();
    } catch {
      outcome = { kind: "error", message: "지금은 탈퇴를 처리하지 못했어요. 잠시 후 다시 시도해 주세요." } as const;
    }
    if (outcome.kind === "error") {
      busy.current = false;
      setSubmitting(false);
      setError(outcome.message);
      return;
    }
    try {
      sessionStorage.setItem(FLASH_KEY, encodeFlash(outcome.kind === "done" ? DONE_MESSAGE : ALREADY_MESSAGE, "/", Date.now()));
    } catch {
      // 저장소를 못 쓰면 안내만 생략된다.
    }
    // 세션이 정리된 상태로 서버 화면을 다시 그리도록 전체 이동한다(뒤로 가기로 이 화면에 돌아오지 않게 replace).
    window.location.replace("/");
  }

  return (
    <div className="flex flex-col gap-(--space-lg)">
      <h2 className="nova-title text-ink">탈퇴하기 전에 확인해 주세요</h2>
      <div className="nova-body flex flex-col gap-(--space-sm) text-ink">
        <p>계정과 메일 주소는 바로 지워져요.</p>
        <p>남긴 댓글, 평점, 의견은 남지만 회원 정보와의 연결은 끊겨요. 댓글에는 지금 닉네임만 남아요.</p>
        <p>지금 닉네임은 다른 사람이 다시 쓸 수 없어요.</p>
      </div>
      <Checkbox label="안내를 모두 확인했어요" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
      {error && !confirming && (
        <div>
          <Notice>{error}</Notice>
        </div>
      )}
      <Button
        ref={openerRef}
        variant="secondary"
        disabled={!checked}
        aria-haspopup="dialog"
        onClick={() => {
          setError(null);
          setConfirming(true);
        }}
        className="w-full"
      >
        탈퇴하기
      </Button>
      {confirming && (
        <Dialog
          open
          pending={submitting}
          error={error}
          onClose={() => {
            if (!submitting) setConfirming(false);
          }}
          title="정말 탈퇴할까요?"
          body="탈퇴하면 되돌릴 수 없어요."
          cancel="취소"
          confirm={submitting ? "탈퇴 중…" : "탈퇴"}
          onCancel={() => {
            if (!submitting) setConfirming(false);
          }}
          onConfirm={withdraw}
        />
      )}
    </div>
  );
}
