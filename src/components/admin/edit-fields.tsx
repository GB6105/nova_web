"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { TextField } from "@/components/ui/text-field";
import { TextArea } from "@/components/ui/text-area";
import { Button } from "@/components/ui/button";
export function CoverField({ initial }: { initial: string | null }) {
  const [path, setPath] = useState(initial ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return <div className="flex flex-col gap-2">
    <TextField type="file" label="표지" accept="image/jpeg,image/png,image/webp" help="JPG, PNG, WebP · 최대 2 MiB" onChange={async event => {
      const file = event.target.files?.[0]; if (!file || pending) return;
      setError("");
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2097152) { setError("2 MiB 이하의 JPG, PNG, WebP 파일을 선택해 주세요."); event.target.value = ""; return; }
      const input = event.currentTarget;
      input.setCustomValidity("표지 업로드가 끝날 때까지 기다려 주세요.");
      setPending(true);
      try {
        const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[file.type];
        const next = `uploads/${crypto.randomUUID()}.${extension}`;
        const result = await createClient().storage.from("covers").upload(next, file, { contentType: file.type, upsert: false });
        if (result.error) throw result.error; setPath(next);
      } catch { setError("표지를 올리지 못했어요. 다시 시도해 주세요."); }
      finally { input.setCustomValidity(""); setPending(false); }
    }} />
    <input type="hidden" name="cover_path" value={path} />
    {path && <><p className="nova-meta break-all text-ink-2">표지가 연결되어 있어요.</p><Button variant="secondary" onClick={() => setPath("")}>표지 제거</Button></>}
    <p role="status" className="nova-meta">{pending ? "표지를 올리는 중이에요." : ""}</p><p role="alert" className="nova-meta text-danger empty:hidden">{error}</p>
  </div>;
}
export function EpisodeBody({ initial }: { initial: string }) {
  const [body, setBody] = useState(initial);
  const [preview, setPreview] = useState(false);
  return <div className="flex flex-col gap-2"><label htmlFor="episode-body" className="nova-label">본문</label>
    <TextArea id="episode-body" aria-label="본문" name="body" value={body} onChange={event => setBody(event.target.value)} required maxLength={300000} className="min-h-80 resize-y" />
    <Button variant="secondary" aria-expanded={preview} onClick={() => setPreview(!preview)}>{preview ? "미리보기 닫기" : "본문 미리보기"}</Button>
    {preview && <section aria-label="본문 미리보기" className="nova-body whitespace-pre-wrap break-words rounded-md border border-rule p-5">{body || "본문을 입력해 주세요."}</section>}
  </div>;
}
