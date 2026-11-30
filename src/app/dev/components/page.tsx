import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FeedbackAdminSection } from "./_sections/feedback-admin";
import { FormsContentSection } from "./_sections/forms-content";
import { FoundationSection } from "./_sections/foundation";
import { NavigationSection } from "./_sections/navigation";

// 공통 컴포넌트 카탈로그: Figma 00 디자인 시스템과 나란히 비교하는 검증용 화면.
// 운영 배포에서는 숨기고 로컬·Vercel Preview에서만 보인다.
export const metadata: Metadata = { title: "컴포넌트", robots: { index: false, follow: false } };

export default function ComponentsCatalogPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return (
    <main className="mx-auto flex w-full max-w-[1040px] flex-col gap-(--space-3xl) py-(--space-2xl) page-x">
      <FoundationSection />
      <NavigationSection />
      <FormsContentSection />
      <FeedbackAdminSection />
    </main>
  );
}
