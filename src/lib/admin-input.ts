// 화면에 그대로 보여도 되는 입력 오류. 이 클래스가 아닌 오류(DB·네트워크)의 문구는 화면에 내지 않는다.
export class FormError extends Error {}
export function kstInput(iso: string | null) {
  return iso ? new Date(new Date(iso).getTime() + 9 * 3600000).toISOString().slice(0, 16) : "";
}
export function publishTime(value: string) {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new FormError("공개 시각을 확인해 주세요.");
  const time = new Date(`${value}:00+09:00`);
  if (!Number.isFinite(time.getTime()) || kstInput(time.toISOString()) !== value) throw new FormError("공개 시각을 확인해 주세요.");
  return time.toISOString();
}
export function csvCell(value: unknown) {
  let text = String(value ?? "");
  // Quoting alone does not stop spreadsheet formula execution.
  if (/^[\s\u0000-\u001f]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}
export function pageNumber(value: string | string[] | undefined) {
  return typeof value === "string" && /^[1-9]\d{0,4}$/.test(value) ? Number(value) : 1;
}
export function uuid(value: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) throw new FormError("대상을 확인해 주세요.");
  return value;
}
// 표지 업로드(edit-fields.tsx)가 만드는 경로만 허용한다. 다른 작품의 파일이나 없는 경로는 저장하지 않는다.
export function isCoverPath(value: string) {
  return /^uploads\/[0-9a-f-]{36}\.(png|jpg|webp)$/.test(value);
}
export function dateLabel(value: string | null) {
  return value ? new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—";
}
