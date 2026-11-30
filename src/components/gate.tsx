import Link from "next/link";
import { KakaoLoginButton } from "@/components/kakao-login-button";
import { onboardingPath } from "@/lib/paths";
import type { GateReason } from "@/lib/reader";

type Props = {
  reason: GateReason;
  next: string; // 가입 완료 후 돌아올 경로
  context: "prologue-end" | "latest" | "locked";
};

const COPY: Record<Props["context"], { title: string; body: string }> = {
  "prologue-end": {
    title: "다음 이야기는 가입 후 읽을 수 있어요",
    body: "카카오 계정으로 가입하면 공개된 모든 회차를 읽을 수 있습니다. 가입을 마치면 바로 다음 화로 이어집니다.",
  },
  latest: {
    title: "최신 화까지 읽으셨어요",
    body: "가입하면 작가에게 다음 화에 바라는 점을 보낼 수 있습니다. 가입을 마치면 이 화면으로 돌아옵니다.",
  },
  locked: {
    title: "이 회차는 가입 후 읽을 수 있어요",
    body: "카카오 계정으로 가입하면 공개된 모든 회차를 읽을 수 있습니다. 가입을 마치면 이 회차로 바로 돌아옵니다.",
  },
};

export function Gate({ reason, next, context }: Props) {
  const copy = COPY[context];
  return (
    <section
      aria-labelledby="gate-title"
      className="rounded-2xl border border-black/10 bg-black/[0.03] p-5 dark:border-white/15 dark:bg-white/[0.04]"
    >
      <h2 id="gate-title" className="text-lg font-bold">
        {copy.title}
      </h2>
      <p className="mt-2 text-[15px] leading-6 text-black/70 dark:text-white/70">{copy.body}</p>
      <div className="mt-4">
        {reason === "login" ? (
          <KakaoLoginButton next={next} />
        ) : (
          <Link
            href={onboardingPath(next)}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-black px-4 text-base font-semibold text-white dark:bg-white dark:text-black"
          >
            가입 마무리하기
          </Link>
        )}
      </div>
    </section>
  );
}
