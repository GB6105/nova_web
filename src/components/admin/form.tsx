"use client";
import { useActionState, type ReactNode } from "react";
import { saveAdminForm } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
export function AdminForm({ kind, id, children, submit = "저장", confirm }: { kind: string; id?: string; children?: ReactNode; submit?: string; confirm?: string }) {
  const [state, action, pending] = useActionState(saveAdminForm, { error: "", success: "" });
  return <form action={action} onSubmit={event => { if (pending || (confirm && !window.confirm(confirm))) event.preventDefault(); }} className="flex w-full max-w-160 flex-col gap-5" aria-busy={pending}>
    <input type="hidden" name="kind" value={kind} />{id && <input type="hidden" name="id" value={id} />}
    <fieldset disabled={pending} className="flex min-w-0 flex-col gap-5">{children}</fieldset>
    <p role="alert" className="nova-meta text-danger empty:hidden">{state.error}</p>
    <p role="status" className="nova-meta text-ink-2 empty:hidden">{state.success}</p>
    <div><Button type="submit" aria-disabled={pending}>{pending ? "처리 중…" : submit}</Button></div>
  </form>;
}
