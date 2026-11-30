"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type Ref } from "react";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/text-area";
import { COMMENT_MAX, canSubmitText, commentErrorMessage } from "@/lib/comments";
import { createClient } from "@/lib/supabase/client";

// 댓글·답글 작성(Figma D3·D4의 write 영역). comments insert만 쓴다. 금칙어·길이 오류는 DB가 돌려주는 사유를 문구로 바꿔 보인다.
// 값을 부모가 쥘 수 있다(답글에서 '@닉네임 ' 채우기). 등록하면 서버 화면을 다시 불러 목록에 반영한다.
type Props = {
  episodeId: string;
  userId: string;
  parentId?: string;
  placeholder: string;
  label: string;
  value?: string;
  onValueChange?: (value: string) => void;
  textareaRef?: Ref<HTMLTextAreaElement>;
};

export function CommentWrite({ episodeId, userId, parentId, placeholder, label, value, onValueChange, textareaRef }: Props) {
  const router = useRouter();
  const [inner, setInner] = useState("");
  const text = value ?? inner;
  const setText = (next: string) => (onValueChange ? onValueChange(next) : setInner(next));
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  // 다시 렌더되기 전에 두 번 눌러도 한 번만 보내도록 동기 플래그를 둔다.
  const busy = useRef(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current || !canSubmitText(text, COMMENT_MAX)) return;
    busy.current = true;
    setSending(true);
    setError(null);
    const { error: err } = await createClient()
      .from("comments")
      .insert({ episode_id: episodeId, author_id: userId, body: text.trim(), ...(parentId ? { parent_id: parentId } : {}) });
    busy.current = false;
    setSending(false);
    if (err) {
      setError(commentErrorMessage(err.message, err.code));
      return;
    }
    setText("");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-(--space-xs)" noValidate>
      <TextArea
        aria-label={label}
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        maxLength={COMMENT_MAX}
        error={Boolean(error)}
        help={error ?? undefined}
      />
      <Button type="submit" disabled={!canSubmitText(text, COMMENT_MAX)} aria-disabled={sending || undefined} className="w-full">
        {sending ? "등록 중…" : "등록"}
      </Button>
    </form>
  );
}
