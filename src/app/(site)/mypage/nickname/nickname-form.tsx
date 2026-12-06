"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { TextField } from "@/components/ui/text-field";
import { encodeFlash, FLASH_KEY } from "@/lib/flash";
import { formatChangeTime, nicknameChangeErrorMessage } from "@/lib/mypage";
import { NICKNAME_MESSAGE, NICKNAME_PATTERN, type NicknameCheck, type NicknameCode } from "@/lib/signup";
import { createClient } from "@/lib/supabase/client";

const CHECK_DELAY_MS = 350;

// 닉네임 변경(Figma E3). change_nickname RPC 한 번으로 바꾸고, 7일에 한 번만 가능하다(서버가 막고, 화면에서도 다음 변경 가능일을 알린다).
// 입력하는 동안 nickname_check로 형식·금칙어·사용 중 여부를 안내한다(가입 화면과 같은 규칙).
export function NicknameForm({ current, nextChangeAt }: { current: string; nextChangeAt: string | null }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [remote, setRemote] = useState<{ value: string; result: NicknameCode | "error" } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverLocked, setServerLocked] = useState(false);
  const submittingRef = useRef(false);
  const lockNoticeRef = useRef<HTMLDivElement>(null);

  const locked = nextChangeAt !== null || serverLocked;
  const typed = value.trim();
  const same = typed.toLowerCase() === current.toLowerCase();
  const formatOk = NICKNAME_PATTERN.test(typed);

  // 입력이 멈춘 뒤에 안내한다(한 글자째·한글 조합 중에 오류가 깜빡이지 않게). 형식은 화면에서 바로 판정한다.
  const check: NicknameCheck = !typed || same || locked
    ? { status: "idle" }
    : remote?.value !== typed
      ? { status: "checking" }
      : remote.result === "error"
        ? { status: "error" }
        : { status: "done", code: remote.result };

  // 서버가 7일 제한으로 거부하면 입력과 버튼이 잠기며 포커스를 잃으므로 잠금 안내로 옮긴다.
  useEffect(() => {
    if (serverLocked) lockNoticeRef.current?.focus();
  }, [serverLocked]);

  useEffect(() => {
    if (!typed || same || locked) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (!formatOk) {
        setRemote({ value: typed, result: "format" });
        return;
      }
      const { data, error: e } = await createClient().rpc("nickname_check", { p: typed });
      if (cancelled) return;
      setRemote({ value: typed, result: e || !data ? "error" : (data as NicknameCode) });
    }, CHECK_DELAY_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [typed, same, locked, formatOk]);

  const problem = same ? "지금 쓰고 있는 닉네임이에요." : check.status === "done" && check.code !== "ok" ? NICKNAME_MESSAGE[check.code] : null;
  const ready = !locked && typed.length > 0 && !same && (check.status === "done" ? check.code === "ok" : check.status === "error");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || !ready) return;
    submittingRef.current = true;
    setSubmitting(true);
    setError(null);
    const { error: e } = await createClient().rpc("change_nickname", { p_new: typed });
    if (e) {
      submittingRef.current = false;
      setSubmitting(false);
      // 서버가 거부한 사유(사용 중·7일 제한)를 안내한다. 닉네임이 겹친 경우 입력 옆 안내도 맞춘다.
      if (e.message.includes("nickname not available")) setRemote({ value: typed, result: "taken" });
      if (e.message.includes("once a week")) {
        setServerLocked(true);
        router.refresh();
      }
      // 7일 제한은 위 잠금 안내가 같은 내용을 알리므로 입력 도움말에는 다시 쓰지 않는다(같은 문구가 두 번 읽히지 않게).
      if (!e.message.includes("once a week")) setError(nicknameChangeErrorMessage(e.message));
      return;
    }
    try {
      sessionStorage.setItem(FLASH_KEY, encodeFlash("닉네임을 바꿨어요.", "/mypage", Date.now()));
    } catch {
      // 저장소를 못 쓰면 안내만 생략된다.
    }
    router.push("/mypage");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-(--space-lg)" noValidate>
      {locked && (
        <div ref={lockNoticeRef} role="status" tabIndex={-1} className="outline-none">
          <Notice>
            닉네임은 일주일에 한 번 바꿀 수 있어요.
            {nextChangeAt && ` ${formatChangeTime(new Date(nextChangeAt))} (한국 시간) 이후에 바꿀 수 있어요.`}
          </Notice>
        </div>
      )}
      <TextField
        label="새 닉네임"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError(null);
        }}
        placeholder={current}
        maxLength={12}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        disabled={locked}
        helpLive
        helpBusy={check.status === "checking"}
        error={Boolean(problem || error)}
        help={
          problem ??
          error ??
          (check.status === "done"
            ? "사용할 수 있는 닉네임이에요."
            : check.status === "checking"
              ? "확인 중…"
              : "2~12자, 일주일에 한 번 바꿀 수 있어요")
        }
      />
      <Button type="submit" disabled={!ready} aria-disabled={submitting || undefined} className="w-full">
        {submitting ? "저장 중…" : "저장"}
      </Button>
    </form>
  );
}
