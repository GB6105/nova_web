"use client";

import { useState } from "react";
import { FinishSignupLink } from "@/components/finish-signup-link";
import { KakaoLoginButton } from "@/components/kakao-login-button";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { IconButton } from "@/components/ui/icon-button";
import { ListRow } from "@/components/ui/list-row";

// 모바일 상단바 메뉴(Figma에 메뉴 화면이 없어 BottomSheet로 만든 최소 메뉴).
// guest: 카카오로 시작하기 / member: 닉네임·로그아웃 / incomplete: 로그인했지만 가입 미완료.
export type MenuViewer =
  | { type: "guest" }
  | { type: "incomplete" }
  | { type: "member"; nickname: string };

export function MenuButton({ viewer }: { viewer: MenuViewer }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <IconButton icon="menu" label="메뉴" onClick={() => setOpen(true)} aria-haspopup="dialog" />
      <BottomSheet open={open} onClose={close} label="메뉴">
        {/* 링크를 눌러 이동하면(같은 화면 포함) 시트를 닫는다. */}
        <div
          className="flex flex-col pb-(--space-md)"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) close();
          }}
        >
          {viewer.type === "member" && (
            <p className="nova-item truncate py-(--space-sm) text-ink">{viewer.nickname}</p>
          )}
          {viewer.type === "guest" && (
            <div className="pb-(--space-sm)">
              <KakaoLoginButton />
            </div>
          )}
          {viewer.type === "incomplete" && (
            <div className="pb-(--space-sm)">
              <FinishSignupLink className="w-full" />
            </div>
          )}
          {viewer.type === "member" && <ListRow label="마이페이지" href="/mypage" />}
          <ListRow label="작품 전체" href="/works" />
          <ListRow label="이용약관" href="/terms" />
          <ListRow label="개인정보처리방침" href="/privacy" />
          {viewer.type !== "guest" && (
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="nova-body flex h-14 w-full items-center text-left text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                로그아웃
              </button>
            </form>
          )}
        </div>
      </BottomSheet>
    </>
  );
}
