import { Suspense } from "react";
import { redirect } from "next/navigation";
import { KakaoLoginButton } from "@/components/kakao-login-button";
import { MobileTopBar } from "@/components/site-chrome";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/paths";
import { getViewer } from "@/lib/viewer";
import { OnboardingForm } from "./onboarding-form";

export default function OnboardingPage({ searchParams }: PageProps<"/onboarding">) {
  return (
    <>
      <MobileTopBar type="back" title="가입 마무리" backHref="/" />
      <main className="page-x mx-auto w-full max-w-screen-sm py-8">
        <h1 className="text-2xl font-bold">가입을 마무리해 주세요</h1>
        <p className="mt-2 text-[15px] leading-6 text-black/70 dark:text-white/70">
          서비스에서 쓸 닉네임을 정하고 약관에 동의하면 가입이 끝나요. 카카오 프로필(이름·사진)은 쓰지 않습니다.
        </p>
        <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-2xl bg-black/5 dark:bg-white/5" />}>
          <Onboarding searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

async function Onboarding({ searchParams }: { searchParams: PageProps<"/onboarding">["searchParams"] }) {
  const next = safeNext((await searchParams).next);
  const viewer = await getViewer();

  if (!viewer.userId) {
    return (
      <div className="mt-8 space-y-3">
        <p className="text-[15px]">먼저 카카오로 로그인해 주세요.</p>
        <KakaoLoginButton next={next} />
      </div>
    );
  }
  if (viewer.nickname) redirect(next);

  // 랜덤 닉네임 placeholder: (형용사)+(명사), 사용 중·예약된 닉네임과 겹치지 않는 값
  const supabase = await createClient();
  const { data: placeholder, error } = await supabase.rpc("generate_nickname");
  // 실패해도 가입은 진행할 수 있다(비워 두면 서버가 다시 만든다). 닉네임 단어 데이터가 비었는지 알 수 있게 기록만 남긴다.
  if (error) console.error("generate_nickname failed", error.message);

  return <OnboardingForm placeholder={placeholder ?? null} next={next} />;
}
