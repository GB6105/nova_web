"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { KakaoLoginButton } from "@/components/kakao-login-button";
import { useHydrated, useIsDesktop } from "@/components/use-is-desktop";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, buttonClassName } from "@/components/ui/button";
import { gateStartsOpen, shouldAutoOpenGate, type GateContext } from "@/lib/gate-state";
import { EPISODE_END_ID, onboardingPath } from "@/lib/paths";
import type { GateReason } from "@/lib/reader";

// 하단 바의 다음화(›)가 이 이벤트로 게이트를 연다(GateNextButton).
export const OPEN_GATE_EVENT = "nova:open-gate";

type Props = {
  reason: GateReason;
  next: string; // 가입 완료 후 돌아올 경로
  context: GateContext;
};

const COPY = {
  login: {
    "prologue-end": { title: "1화부터는 로그인하고 읽어요", body: "카카오로 시작하면 읽던 자리에서 바로 이어져요." },
    locked: { title: "1화부터는 로그인하고 읽어요", body: "카카오로 시작하면 읽던 자리에서 바로 이어져요." },
    // Figma에 없는 경우(프롤로그가 최신 회차): 기존 문구를 유지한다.
    latest: {
      title: "최신 화까지 읽으셨어요",
      body: "가입하면 작가에게 다음 화에 바라는 점을 보낼 수 있어요. 가입을 마치면 이 화면으로 돌아와요.",
    },
  },
  onboarding: {
    title: "가입을 마치면 이어서 읽을 수 있어요",
    body: "닉네임을 정하고 약관에 동의하면 가입이 끝나요.",
  },
} as const;

function GateContent({ reason, next, context, onClose, titleId }: Props & { onClose: () => void; titleId: string }) {
  const copy = reason === "login" ? COPY.login[context] : COPY.onboarding;
  return (
    <div className="flex flex-col gap-(--space-md) px-(--space-2xs) pb-(--space-md) lg:p-(--space-xl)">
      <h2 id={titleId} className="nova-title text-ink">
        {copy.title}
      </h2>
      <p className="nova-body text-ink-2">{copy.body}</p>
      {reason === "login" ? (
        <KakaoLoginButton next={next} label="카카오 로그인" />
      ) : (
        <Link href={onboardingPath(next)} className={buttonClassName({ className: "w-full" })}>
          가입 마무리하기
        </Link>
      )}
      <Button variant="ghost" onClick={onClose} className="w-full">
        다음에 할게요
      </Button>
      {reason === "login" && (
        <p className="nova-meta text-ink-2">만 14세 이상만 가입할 수 있어요. 메일 알림 수신은 선택이에요.</p>
      )}
    </div>
  );
}

// 열람 게이트. 모바일은 바텀시트, 1024 이상은 가운데 대화상자(폭 440).
// - 잠긴 회차(locked): 열린 채로 시작하고, 닫으면 본문 자리에 안내와 다시 여는 버튼이 남는다.
// - 프롤로그 끝·최신 회차 끝: 끝 표시(#episode-end)가 화면에 들어오면 한 번 자동으로 열린다.
export function ReaderGate({ reason, next, context }: Props) {
  const desktop = useIsDesktop();
  // 뷰포트 판정이 끝난 뒤에만 시트/대화상자를 그린다(모바일 시트가 먼저 열렸다 바뀌는 것을 막는다).
  const hydrated = useHydrated();
  const titleId = useId();
  const [open, setOpen] = useState(gateStartsOpen(context));
  const openedOnce = useRef(gateStartsOpen(context));
  const dialogRef = useRef<HTMLDialogElement>(null);

  function openGate() {
    openedOnce.current = true;
    setOpen(true);
  }
  const close = () => setOpen(false);

  useEffect(() => {
    window.addEventListener(OPEN_GATE_EVENT, openGate);
    return () => window.removeEventListener(OPEN_GATE_EVENT, openGate);
  }, []);

  useEffect(() => {
    if (context === "locked") return;
    const end = document.getElementById(EPISODE_END_ID);
    if (!end) return;
    const observer = new IntersectionObserver((entries) => {
      const endVisible = entries.some((e) => e.isIntersecting);
      if (shouldAutoOpenGate({ context, endVisible, alreadyOpened: openedOnce.current })) {
        openedOnce.current = true;
        setOpen(true);
      }
    });
    observer.observe(end);
    return () => observer.disconnect();
  }, [context]);

  // 데스크톱 대화상자는 네이티브 <dialog>로 포커스 가두기·Esc 닫기를 브라우저에 맡긴다.
  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && desktop && !el.open) el.showModal();
    if ((!open || !desktop) && el.open) el.close();
  }, [open, desktop, hydrated]);

  return (
    <>
      {context === "locked" && (
        <section className="flex flex-col items-start gap-(--space-sm) rounded-lg bg-paper-2 p-(--space-lg)">
          <p className="nova-item text-ink">이 회차는 가입 후 읽을 수 있어요</p>
          <p className="nova-body text-ink-2">
            {reason === "login" ? "카카오로 시작하면 바로 읽을 수 있어요." : "가입을 마치면 이어서 읽을 수 있어요."}
          </p>
          <Button onClick={openGate} aria-haspopup="dialog">
            {reason === "login" ? "카카오로 시작하기" : "가입 마무리하기"}
          </Button>
        </section>
      )}
      {hydrated && desktop && (
        <dialog
          ref={dialogRef}
          aria-labelledby={titleId}
          onClose={() => setOpen(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
          className="m-auto w-110 max-w-[calc(100%-2*var(--space-md))] flex-col rounded-lg border border-rule bg-paper p-0 text-ink dark:bg-paper-2 shadow-dialog backdrop:bg-scrim/45 open:flex"
        >
          <GateContent reason={reason} next={next} context={context} onClose={close} titleId={titleId} />
        </dialog>
      )}
      {hydrated && !desktop && (
        <BottomSheet open={open} onClose={close} label="가입 안내" labelledBy={titleId}>
          <GateContent reason={reason} next={next} context={context} onClose={close} titleId={titleId} />
        </BottomSheet>
      )}
    </>
  );
}
