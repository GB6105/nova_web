import type { ReactNode } from "react";
import { DesktopHeader } from "@/components/site-chrome";
import { FlashNotice } from "@/components/flash-notice";
import { SignupDoneNotice } from "@/components/signup-done-notice";
import { Footer } from "@/components/ui/footer";

// 일반 화면의 공통 틀: 1024 이상 헤더 + 본문 + 푸터. 열람 화면은 이 틀을 쓰지 않는다((reader) 라우트 그룹).
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <DesktopHeader />
      <div className="flex flex-1 flex-col">
        <SignupDoneNotice />
        <FlashNotice />
        {children}
      </div>
      <div className="safe-bottom bg-paper-2">
        <Footer />
      </div>
    </>
  );
}
