"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { ToggleRow } from "@/components/ui/toggle-row";
import { encodeFlash, FLASH_KEY } from "@/lib/flash";
import { marketingErrorMessage } from "@/lib/mypage";
import { createClient } from "@/lib/supabase/client";

// 메일 알림(광고성 정보 이메일 수신 동의) 설정(Figma E2). 선택 동의이고, 동의하지 않아도 가입·열람에는 영향이 없다.
// 변경은 rpc('set_marketing_consent')만 쓴다(source·doc_version은 서버가 정한다. consents에 직접 insert하지 않는다).
// 알림 메일 주소 입력·확인 메일은 메일 발송 서비스(D11)가 정해지면 추가한다.
export function MailForm({ initial }: { initial: boolean }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const busy = useRef(false);
  const changed = value !== saved;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || !changed) return;
    busy.current = true;
    setSubmitting(true);
    setError(null);
    const { error: e } = await createClient().rpc("set_marketing_consent", { p_agreed: value });
    busy.current = false;
    setSubmitting(false);
    if (e) {
      setError(marketingErrorMessage(e.message));
      return;
    }
    setSaved(value);
    try {
      sessionStorage.setItem(FLASH_KEY, encodeFlash(value ? "메일 알림을 켰어요." : "메일 알림을 껐어요.", "/mypage", Date.now()));
    } catch {
      // 저장소를 못 쓰면 안내만 생략된다.
    }
    router.push("/mypage");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-(--space-lg)" noValidate>
      <ToggleRow
        label="광고성 정보 이메일 수신 (선택)"
        description="새 회차 소식 등을 이메일로 받아요. 동의하지 않아도 모든 회차를 읽을 수 있어요."
        checked={value}
        onChange={(e) => {
          setValue(e.target.checked);
          setError(null);
        }}
      />
      {error && (
        <div role="alert">
          <Notice>{error}</Notice>
        </div>
      )}
      <Button type="submit" disabled={!changed} aria-disabled={submitting || undefined} className="w-full">
        {submitting ? "저장 중…" : "저장"}
      </Button>
    </form>
  );
}
