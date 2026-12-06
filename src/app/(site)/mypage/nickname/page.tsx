import { Suspense } from "react";
import type { Metadata } from "next";
import { MypageGate } from "@/components/mypage-gate";
import { MypageShell } from "@/components/mypage-shell";
import { loadMypageViewer } from "@/lib/mypage-data";
import { nicknameCooldown } from "@/lib/mypage";
import { Skeleton } from "@/components/ui/skeleton";
import { NicknameForm } from "./nickname-form";

export const metadata: Metadata = { title: "닉네임 변경" };

export default function NicknamePage() {
  return (
    <MypageShell title="닉네임" backHref="/mypage">
      <Suspense fallback={<Skeleton className="h-[calc(var(--size-control)*4)] rounded-lg" />}>
        <Content />
      </Suspense>
    </MypageShell>
  );
}

async function Content() {
  const me = await loadMypageViewer();
  if (me.kind !== "member") return <MypageGate kind={me.kind} next="/mypage/nickname" />;
  const cooldown = nicknameCooldown(me.nicknameChangedAt, new Date());
  return <NicknameForm current={me.nickname} nextChangeAt={cooldown.nextAt ? cooldown.nextAt.toISOString() : null} />;
}
