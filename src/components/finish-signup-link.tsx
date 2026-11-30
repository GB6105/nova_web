"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { buttonClassName } from "@/components/ui/button";
import { onboardingPath } from "@/lib/paths";

// 로그인은 했지만 가입 직후 화면을 마치지 않은 사용자. 마친 뒤 지금 화면으로 돌아온다.
export function FinishSignupLink({ label = "가입 마무리하기", className }: { label?: string; className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  if (pathname.startsWith("/onboarding")) return null;
  return (
    <Link
      href={onboardingPath(pathname)}
      onClick={(event) => {
        // Cmd·Ctrl·Shift·Alt 클릭과 가운데 클릭은 브라우저 기본 동작(새 탭·새 창)을 유지한다.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        // 누른 시점의 쿼리와 #위치(예: #episode-end)까지 복귀 경로에 담는다.
        event.preventDefault();
        const { pathname: path, search, hash } = window.location;
        router.push(onboardingPath(`${path}${search}${hash}`));
      }}
      className={buttonClassName({ className })}
    >
      {label}
    </Link>
  );
}
