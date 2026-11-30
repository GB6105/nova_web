import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthStatus } from "@/components/auth-status";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "nova", template: "%s · nova" },
  description: "모바일로 읽는 웹소설",
};

// viewport-fit=cover: 노치·홈 인디케이터 영역을 env(safe-area-inset-*)로 처리한다.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <header className="safe-top sticky top-0 z-10 border-b border-black/10 bg-paper/90 backdrop-blur dark:border-white/10">
          <div className="page-x mx-auto flex h-14 w-full max-w-screen-sm items-center justify-between gap-3">
            <Link href="/" className="flex min-h-11 items-center text-xl font-extrabold tracking-tight">
              nova
            </Link>
            {/* 세션(쿠키)을 읽는 부분만 요청 시점에 스트리밍한다 (Cache Components) */}
            <Suspense fallback={<div className="h-11 w-16" />}>
              <AuthStatus />
            </Suspense>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="page-x safe-bottom mx-auto w-full max-w-screen-sm border-t border-black/10 py-4 text-sm text-black/55 dark:border-white/10 dark:text-white/55">
          <nav className="flex gap-4">
            <Link href="/terms" className="flex min-h-11 items-center">
              이용약관
            </Link>
            <Link href="/privacy" className="flex min-h-11 items-center font-semibold">
              개인정보처리방침
            </Link>
          </nav>
        </footer>
      </body>
    </html>
  );
}
