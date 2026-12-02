import { Suspense } from "react";
import { FinishSignupLink } from "@/components/finish-signup-link";
import { HeaderLoginButton } from "@/components/kakao-login-button";
import { MenuButton, type MenuViewer } from "@/components/menu-button";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/ui/site-header";
import { TopBar } from "@/components/ui/top-bar";
import { getViewer } from "@/lib/viewer";

// 1024 이상에서만 보이는 헤더. 세션(쿠키)을 읽으므로 Suspense 안에서 요청 시점에 그린다(Cache Components).
export function DesktopHeader() {
  return (
    <div className="hidden lg:block">
      <Suspense fallback={<div className="h-16 border-b border-rule bg-paper" />}>
        <DesktopHeaderContent />
      </Suspense>
    </div>
  );
}

async function DesktopHeaderContent() {
  const viewer = await getViewer();
  if (viewer.nickname !== null) {
    return (
      <SiteHeader
        type="member"
        nickname={viewer.nickname}
        accountHref="/mypage"
        trailing={
          <form action="/auth/signout" method="post">
            <Button type="submit" variant="ghost">
              로그아웃
            </Button>
          </form>
        }
      />
    );
  }
  return (
    <SiteHeader
      login={viewer.userId ? <FinishSignupLink /> : <HeaderLoginButton />}
    />
  );
}

// 모바일(1023 이하) 상단바. 1024 이상에서는 DesktopHeader가 대신한다. 맨 위에 붙으므로 safe-top을 준다.
type MobileTopBarProps =
  | { type?: "home" }
  | { type: "back"; title: string; backHref: string; titleAs?: "h1" | "p" };

export function MobileTopBar(props: MobileTopBarProps) {
  return (
    <div className="safe-top bg-paper lg:hidden">
      {props.type === "back" ? (
        <TopBar type="back" title={props.title} backHref={props.backHref} titleAs={props.titleAs} />
      ) : (
        <TopBar
            menu={
            <Suspense fallback={<span className="size-(--size-hit) shrink-0" />}>
              <MobileMenu />
            </Suspense>
          }
        />
      )}
    </div>
  );
}

async function MobileMenu() {
  const viewer = await getViewer();
  const menuViewer: MenuViewer = viewer.nickname !== null
    ? { type: "member", nickname: viewer.nickname }
    : viewer.userId
      ? { type: "incomplete" }
      : { type: "guest" };
  return <MenuButton viewer={menuViewer} />;
}
