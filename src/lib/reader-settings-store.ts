import { createSettingsStore } from "./reader-settings";

// 브라우저용 설정 저장소(localStorage + 메모리 fallback). ReaderRoot와 설정 버튼이 함께 쓴다.
export const settingsStore = createSettingsStore(() => {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null; // 저장소 접근 자체가 막힌 경우
  }
});
