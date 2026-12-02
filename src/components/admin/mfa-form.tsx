"use client";
import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

export function MfaForm() {
  const [factors, setFactors] = useState<{ id: string; friendly_name?: string }[] | null>(null);
  const [factor, setFactor] = useState("");
  const [enrollment, setEnrollment] = useState<{ qr: string; secret: string } | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  useEffect(() => {
    let alive = true;
    void createClient().auth.mfa.listFactors().then(({ data, error }) => {
      if (!alive) return;
      if (error) { setError("인증 수단을 불러오지 못했어요. 새로고침해 주세요."); return; }
      setFactors(data.totp); setFactor(data.totp[0]?.id ?? "");
    }).catch(() => { if (alive) setError("인증 수단을 불러오지 못했어요. 새로고침해 주세요."); });
    return () => { alive = false; };
  }, []);
  async function enroll() {
    if (busy.current) return; busy.current = true; setPending(true); setError("");
    try {
      const client = createClient();
      const list = await client.auth.mfa.listFactors();
      if (list.error) throw list.error;
      // A reload may leave an unfinished enrollment; remove only this app's unverified factors.
      for (const item of list.data.all.filter(f => f.factor_type === "totp" && f.status === "unverified" && f.friendly_name === "Nova 관리자")) {
        const removed = await client.auth.mfa.unenroll({ factorId: item.id }); if (removed.error) throw removed.error;
      }
      const { data, error } = await client.auth.mfa.enroll({ factorType: "totp", friendlyName: "Nova 관리자", issuer: "Nova" });
      if (error) throw error;
      setFactor(data.id); setEnrollment({ qr: data.totp.qr_code, secret: data.totp.secret });
    } catch { setError("인증 앱을 등록하지 못했어요. 다시 시도해 주세요."); }
    finally { busy.current = false; setPending(false); }
  }
  async function verify(form: FormData) {
    if (busy.current) return; busy.current = true; setPending(true); setError("");
    try {
      const code = String(form.get("code") ?? "");
      if (!/^\d{6}$/.test(code)) { setError("인증 앱의 숫자 6자리를 입력해 주세요."); return; }
      const { error } = await createClient().auth.mfa.challengeAndVerify({ factorId: factor, code });
      if (error) { setError("인증 번호를 확인하고 다시 시도해 주세요."); return; }
      // A full request ensures the server reads the newly upgraded session cookie.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/admin");
    } catch { setError("인증하지 못했어요. 연결을 확인하고 다시 시도해 주세요."); }
    finally { busy.current = false; setPending(false); }
  }
  return <div className="flex flex-col gap-5"><p className="nova-body text-ink-2">관리 화면을 열려면 인증 앱으로 2단계 인증을 완료해 주세요.</p>
    {factors === null && !error && <p role="status">인증 수단을 확인하고 있어요.</p>}
    {factors?.length === 0 && !enrollment && <Button onClick={enroll} disabled={pending}>인증 앱 등록</Button>}
    {enrollment && <><p className="nova-meta">인증 앱에서 QR 코드를 스캔하거나 아래 설정 키를 입력해 주세요.</p>
      {/* Supabase's official SDK returns a data URI for the enrollment QR. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={enrollment.qr} alt="인증 앱 등록 QR 코드" width={240} height={240} className="self-center" />
      <code className="break-all rounded-md bg-paper-2 p-4">{enrollment.secret}</code></>}
    {factor && <form action={verify} className="flex flex-col gap-5" aria-busy={pending}>
      {(factors?.length ?? 0) > 1 && <label className="nova-label">인증 앱<select className="nova-body mt-2 block min-h-13 w-full rounded-md border border-rule bg-paper-2 px-4" value={factor} onChange={event => setFactor(event.target.value)} disabled={pending}>{factors?.map(f => <option key={f.id} value={f.id}>{f.friendly_name ?? "인증 앱"}</option>)}</select></label>}
      <TextField name="code" label="인증 번호" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} required disabled={pending} />
      <Button type="submit" disabled={pending}>{pending ? "확인 중…" : "인증하고 계속"}</Button>
    </form>}
    <p role="alert" className="nova-meta text-danger empty:hidden">{error}</p>
  </div>;
}
