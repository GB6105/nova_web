"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { onboardingPath } from "@/lib/paths";

// 로그인은 했지만 가입 직후 화면을 마치지 않은 사용자. 마친 뒤 지금 화면으로 돌아온다.
export function FinishSignupLink() {
  const pathname = usePathname();
  const router = useRouter();
  if (pathname.startsWith("/onboarding")) return null;
  return (
    <Link
      href={onboardingPath(pathname)}
      onClick={(event) => {
        // 누른 시점의 쿼리와 #위치(예: #episode-end)까지 복귀 경로에 담는다.
        event.preventDefault();
        const { pathname: path, search, hash } = window.location;
        router.push(onboardingPath(`${path}${search}${hash}`));
      }}
      className="flex min-h-11 items-center rounded-xl bg-black px-3 text-sm font-semibold text-white dark:bg-white dark:text-black"
    >
      가입 마무리
    </Link>
  );
}
