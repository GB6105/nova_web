const dateFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function formatDate(iso: string | null): string {
  return iso ? dateFormat.format(new Date(iso)) : "";
}

export const WORK_STATUS_LABEL: Record<string, string> = {
  ongoing: "연재 중",
  completed: "완결",
  hiatus: "휴재",
};
