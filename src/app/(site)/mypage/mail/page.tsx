import { Suspense } from "react";
import type { Metadata } from "next";
import { MypageGate } from "@/components/mypage-gate";
import { MypageShell } from "@/components/mypage-shell";
import { loadMypageViewer } from "@/lib/mypage-data";
import { Skeleton } from "@/components/ui/skeleton";
import { MailForm } from "./mail-form";

export const metadata: Metadata = { title: "메일 알림" };

export default function MailPage() {
  return (
    <MypageShell title="메일 알림" backHref="/mypage">
      <Suspense fallback={<Skeleton className="h-[calc(var(--size-control)*4)] rounded-lg" />}>
        <Content />
      </Suspense>
    </MypageShell>
  );
}

async function Content() {
  const me = await loadMypageViewer();
  if (me.kind !== "member") return <MypageGate kind={me.kind} next="/mypage/mail" />;
  return <MailForm initial={me.marketing} />;
}
