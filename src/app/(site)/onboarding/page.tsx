import { Suspense } from "react";
import { redirect } from "next/navigation";
import { KakaoLoginButton } from "@/components/kakao-login-button";
import { Skeleton } from "@/components/ui/skeleton";
import { MobileTopBar } from "@/components/site-chrome";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/paths";
import { getViewer } from "@/lib/viewer";
import { OnboardingForm } from "./onboarding-form";

export default function OnboardingPage({ searchParams }: PageProps<"/onboarding">) {
  return (
    <Suspense fallback={<OnboardingSkeleton />}>
      <Onboarding searchParams={searchParams} />
    </Suspense>
  );
}

async function Onboarding({ searchParams }: { searchParams: PageProps<"/onboarding">["searchParams"] }) {
  const next = safeNext((await searchParams).next);
  const viewer = await getViewer();

  if (!viewer.userId) {
    return (
      <>
        <MobileTopBar type="back" title="가입" titleAs="p" backHref="/" />
        <main className="page-x mx-auto w-full max-w-screen-sm py-(--space-xl)">
          <div className="flex flex-col gap-(--space-lg)">
            <h1 className="nova-title text-ink">카카오로 시작해 주세요</h1>
            <p className="nova-body text-ink-2">로그인한 뒤 닉네임을 정하고 약관에 동의하면 가입이 끝나요.</p>
            <KakaoLoginButton next={next} />
          </div>
        </main>
      </>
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

function OnboardingSkeleton() {
  return (
    <div aria-hidden="true" className="page-x pt-(--space-lg) lg:bg-paper-2 lg:py-(--space-3xl)">
      <Skeleton className="mx-auto min-h-[calc(var(--size-control)*5)] w-full max-w-card rounded-lg" />
    </div>
  );
}
