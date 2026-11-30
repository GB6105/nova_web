import { getViewer } from "@/lib/viewer";
import { FinishSignupLink } from "@/components/finish-signup-link";
import { KakaoLoginButton } from "@/components/kakao-login-button";

// 헤더 오른쪽: 비회원 → 로그인, 로그인만 함 → 가입 마무리, 회원 → 닉네임·로그아웃
export async function AuthStatus() {
  const viewer = await getViewer();

  if (!viewer.userId) return <KakaoLoginButton size="sm" label="로그인" />;
  if (!viewer.nickname) return <FinishSignupLink />;

  return (
    <div className="flex min-w-0 items-center gap-1">
      <span className="max-w-36 truncate text-sm font-medium">{viewer.nickname}</span>
      <form action="/auth/signout" method="post">
        <button type="submit" className="min-h-11 px-2 text-sm text-black/55 dark:text-white/55">
          로그아웃
        </button>
      </form>
    </div>
  );
}
