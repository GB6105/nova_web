// 읽은 위치(reading_progress.progress, 0~1) 계산·병합·저장 시점. @/ 별칭 없이 node:test로 불러온다.

export const SAVE_INTERVAL_MS = 4000;
// 이 값보다 적게 늘어난 진행은 저장하지 않는다(끝까지 읽은 1은 예외).
export const MIN_PROGRESS_STEP = 0.02;
export const RETRY_BASE_MS = 4000;
export const RETRY_MAX_MS = 60_000;

// 저장 실패 후 다시 시도하기까지 기다릴 시간(지수 백오프, 상한 60초). failures는 연속 실패 횟수(1부터).
export function retryDelay(failures: number): number {
  if (!(failures > 0)) return 0;
  return Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** (failures - 1));
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

// 본문 영역 기준 스크롤 비율: 화면 아래 끝이 본문 시작(0)에서 본문 끝(1)까지 얼마나 지났는지.
// articleTop은 문서 좌표(스크롤 포함)다.
export function computeProgress(params: {
  scrollY: number;
  viewportHeight: number;
  articleTop: number;
  articleHeight: number;
}): number {
  const { scrollY, viewportHeight, articleTop, articleHeight } = params;
  if (!(articleHeight > 0)) return 0;
  return clamp01((scrollY + viewportHeight - articleTop) / articleHeight);
}

// 다시 위로 올려도 '읽음'이 풀리지 않도록 저장값과 현재값 중 큰 값을 유지한다.
export function mergeProgress(saved: number | null | undefined, current: number): number {
  return Math.max(saved == null ? 0 : clamp01(saved), clamp01(current));
}

// 저장 여부. lastSaved가 null이면 아직 행이 없는 것이라 첫 값을 바로 저장한다.
export function shouldSave(params: {
  lastSaved: number | null;
  next: number;
  now: number;
  lastSavedAt: number;
  force?: boolean;
}): boolean {
  const { lastSaved, next, now, lastSavedAt, force = false } = params;
  if (lastSaved === null) return true;
  if (next <= lastSaved) return false;
  if (next >= 1) return true;
  if (force) return next - lastSaved > 0;
  return next - lastSaved >= MIN_PROGRESS_STEP && now - lastSavedAt >= SAVE_INTERVAL_MS;
}
