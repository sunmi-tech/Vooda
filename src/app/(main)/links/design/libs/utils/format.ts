/**
 * 가격 문자열에 천 단위 콤마를 적용합니다.
 * "50000" -> "50,000", "50000원" -> "50,000원"
 */
export function formatPriceWithComma(value: string | undefined): string {
  if (!value || value.trim() === "") return "";
  const withoutCommas = value.replace(/,/g, "");
  const match = withoutCommas.match(/^(\d+)(.*)$/);
  if (!match) return value;
  const num = match[1];
  const suffix = match[2];
  const formatted = num.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return formatted + suffix;
}

/**
 * 저장 시 콤마를 제거합니다. (입력값 정규화)
 */
export function stripPriceCommas(value: string): string {
  return value.replace(/,/g, "");
}
