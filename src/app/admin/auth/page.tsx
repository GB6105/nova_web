import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { KakaoLoginButton } from "@/components/kakao-login-button";
import { MfaForm } from "@/components/admin/mfa-form";
export default async function Page() {
  const client = await createClient();
  const { data } = await client.auth.getClaims();
  const signedIn = !!data?.claims.sub;
  const verified = data?.claims.aal === "aal2";
  if (verified) {
    const role = await client.rpc("is_admin");
    if (role.error) throw new Error("관리자 권한을 확인하지 못했어요.");
    if (role.data) redirect("/admin/works");
  }
  return <main id="main" className="mx-auto flex max-w-120 flex-col gap-6 px-5 py-10"><h1 className="nova-title">관리자 로그인</h1>
    {!signedIn ? <><p className="nova-body text-ink-2">등록된 관리자 계정으로 로그인해 주세요.</p><KakaoLoginButton next="/admin/auth" /></> : verified ? <p role="alert" className="nova-body">이 계정에는 관리자 권한이 없어요.</p> : <MfaForm />}
    <Link href="/" className="nova-label flex min-h-11 items-center text-accent">Nova로 돌아가기</Link>
  </main>;
}
