const dateParts = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

function kstParts(date: Date) {
  const parts = Object.fromEntries(dateParts.formatToParts(date).map((p) => [p.type, p.value]));
  return { year: Number(parts.year), month: Number(parts.month), day: Number(parts.day) };
}

// Asia/Seoul 기준 '11월 4일'. 연도가 올해(KST, now 기준)와 다를 때만 '2025년 11월 4일'.
export function formatDate(iso: string | null, now: Date = new Date()): string {
  if (!iso) return "";
  const d = kstParts(new Date(iso));
  const md = `${d.month}월 ${d.day}일`;
  return d.year === kstParts(now).year ? md : `${d.year}년 ${md}`;
}

export const WORK_STATUS_LABEL: Record<string, string> = {
  ongoing: "연재 중",
  completed: "완결",
  hiatus: "휴재",
};

const yearMonthFormat = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "long" });

// '2026년 11월'(Asia/Seoul)
export function formatYearMonth(iso: string): string {
  return yearMonthFormat.format(new Date(iso));
}
