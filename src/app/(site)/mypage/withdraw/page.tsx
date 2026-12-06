import { Suspense } from "react";
import type { Metadata } from "next";
import { MypageGate } from "@/components/mypage-gate";
import { MypageShell } from "@/components/mypage-shell";
import { loadMypageViewer } from "@/lib/mypage-data";
import { Skeleton } from "@/components/ui/skeleton";
import { WithdrawForm } from "./withdraw-form";

export const metadata: Metadata = { title: "회원 탈퇴" };

export default function WithdrawPage() {
  return (
    <MypageShell title="회원 탈퇴" backHref="/mypage">
      <Suspense fallback={<Skeleton className="h-[calc(var(--size-control)*4)] rounded-lg" />}>
        <Content />
      </Suspense>
    </MypageShell>
  );
}

async function Content() {
  const me = await loadMypageViewer();
  if (me.kind !== "member") return <MypageGate kind={me.kind} next="/mypage/withdraw" />;
  return <WithdrawForm />;
}
