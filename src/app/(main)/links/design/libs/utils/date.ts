/**
 * ISO 8601 형식의 날짜 문자열을 "월/일 시:분" 형식으로 포맷팅합니다.
 * @param isoString ISO 8601 형식의 날짜 문자열
 * @returns 포맷팅된 날짜 문자열
 */
export function formatDate(isoString: string | undefined): string {
  if (!isoString) return "";
  try {
    const date = new Date(isoString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hours = date.getHours();
    const minutes = date.getMinutes();
    return `${month}/${day} ${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  } catch {
    return "";
  }
}

/**
 * datetime-local input에서 사용할 수 있도록 ISO 8601을 변환합니다.
 * @param isoString ISO 8601 형식의 날짜 문자열
 * @returns datetime-local input 형식 (YYYY-MM-DDTHH:mm)
 */
export function formatDateTimeForInput(isoString: string | undefined): string {
  if (!isoString) return "";
  try {
    const date = new Date(isoString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  } catch {
    return "";
  }
}

/**
 * datetime-local input 값을 ISO 8601로 변환합니다.
 * @param value datetime-local input 값 (YYYY-MM-DDTHH:mm)
 * @returns ISO 8601 형식의 날짜 문자열
 */
export function parseDateTimeFromInput(value: string): string {
  if (!value) return "";
  try {
    const date = new Date(value);
    return date.toISOString();
  } catch {
    return "";
  }
}

/**
 * D-DAY를 계산합니다.
 * @param targetDate 목표 날짜 (ISO 8601 형식)
 * @returns D-DAY 숫자 (과거는 음수, 오늘은 0, 미래는 양수) 또는 null
 */
export function calculateDDay(targetDate: string | undefined): number | null {
  if (!targetDate) return null;
  try {
    const target = new Date(targetDate);
    const today = new Date();
    // 시간을 00:00:00으로 설정하여 날짜만 비교
    today.setHours(0, 0, 0, 0);
    target.setHours(0, 0, 0, 0);

    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  } catch {
    return null;
  }
}
