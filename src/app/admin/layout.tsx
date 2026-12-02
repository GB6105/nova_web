import type { Metadata } from "next";
import { Suspense } from "react";
export const metadata: Metadata = { title: "Nova 관리", robots: { index: false, follow: false } };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p className="nova-body p-8" role="status">관리 화면을 불러오는 중이에요.</p>}>{children}</Suspense>;
}
