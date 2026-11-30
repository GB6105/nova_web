import type { Metadata, Viewport } from "next";
import { DesktopHeader } from "@/components/site-chrome";
import { Footer } from "@/components/ui/footer";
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
        <DesktopHeader />
        <div className="flex-1">{children}</div>
        <div className="safe-bottom bg-paper-2">
          <Footer />
        </div>
      </body>
    </html>
  );
}
