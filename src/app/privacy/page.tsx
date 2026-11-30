import type { Metadata } from "next";
import { MobileTopBar } from "@/components/site-chrome";
import { PRIVACY_VERSION } from "@/lib/legal";

export const metadata: Metadata = { title: "개인정보처리방침" };

// 처리방침 전문은 확정 전이다(docs/progress.md '결정 필요'). 확정된 운영 원칙만 먼저 싣는다.
export default function PrivacyPage() {
  return (
    <>
      <MobileTopBar type="back" title="개인정보처리방침" backHref="/" />
      <main className="page-x mx-auto w-full max-w-screen-sm py-8">
        <h1 className="text-2xl font-bold">개인정보처리방침</h1>
        <p className="mt-1 text-sm text-black/55 dark:text-white/55">버전 {PRIVACY_VERSION}</p>
        <p className="mt-6 rounded-xl bg-black/5 p-4 text-[15px] leading-6 dark:bg-white/5">
          처리방침 전문은 확정되는 대로 이 페이지에 게시합니다.
        </p>
        <h2 className="mt-8 text-base font-bold">운영 원칙</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-[15px] leading-7">
          <li>이름·카카오 닉네임·프로필 사진 같은 실명 정보는 저장하거나 표시하지 않습니다. 카카오 로그인 시 전달되는 프로필 값은 저장 즉시 삭제합니다.</li>
          <li>서비스 안의 모든 공개 영역에는 회원이 정한 서비스 닉네임만 표시합니다.</li>
          <li>광고성 정보 이메일 수신은 선택 사항이며, 동의하지 않아도 모든 회차를 읽을 수 있습니다.</li>
          <li>탈퇴하면 개인정보를 지체 없이 파기합니다.</li>
        </ul>
      </main>
    </>
  );
}
