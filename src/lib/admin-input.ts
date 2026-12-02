export function kstInput(iso: string | null) {
  return iso ? new Date(new Date(iso).getTime() + 9 * 3600000).toISOString().slice(0, 16) : "";
}
export function publishTime(value: string) {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Error("공개 시각을 확인해 주세요.");
  const time = new Date(`${value}:00+09:00`);
  if (!Number.isFinite(time.getTime()) || kstInput(time.toISOString()) !== value) throw new Error("공개 시각을 확인해 주세요.");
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
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) throw new Error("대상을 확인해 주세요.");
  return value;
}
export function dateLabel(value: string | null) {
  return value ? new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—";
}
