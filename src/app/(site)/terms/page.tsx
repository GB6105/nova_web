import type { Metadata } from "next";
import { MobileTopBar } from "@/components/site-chrome";
import { TERMS_VERSION } from "@/lib/legal";

export const metadata: Metadata = { title: "이용약관" };

// 약관 전문은 확정 전이다(docs/progress.md '결정 필요'). 확정된 조항만 먼저 싣는다.
export default function TermsPage() {
  return (
    <>
      <MobileTopBar type="back" title="이용약관" backHref="/" />
      <main className="page-x mx-auto w-full max-w-screen-sm py-8">
        <h1 className="text-2xl font-bold">이용약관</h1>
        <p className="mt-1 text-sm text-black/55 dark:text-white/55">버전 {TERMS_VERSION}</p>
        <p className="mt-6 rounded-xl bg-black/5 p-4 text-[15px] leading-6 dark:bg-white/5">
          약관 전문은 확정되는 대로 이 페이지에 게시합니다.
        </p>
        <h2 className="mt-8 text-base font-bold">독자 피드백</h2>
        <p className="mt-2 text-[15px] leading-7">
          독자가 보낸 피드백은 작가가 참고하는 용도로만 쓰이며, 피드백 내용이 작품에 반영되더라도 별도의 보상이나 권리를
          주장할 수 없습니다.
        </p>
      </main>
    </>
  );
}
