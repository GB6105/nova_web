// 조건부 className 결합. 값이 없는 항목(false·null·undefined·"")은 뺀다.
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
