"use client";

import { ErrorView } from "@/components/error-view";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

// 루트 레이아웃에서 난 오류용. 루트 레이아웃을 대신하므로 html·body와 전역 스타일을 직접 둔다.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="ko" className={`${fontVariables} h-full antialiased`}>
      <head>
        <title>불러오지 못했어요 · nova</title>
      </head>
      <body className="flex min-h-full flex-col">
        <ErrorView error={error} retry={retry} standalone />
      </body>
    </html>
  );
}
