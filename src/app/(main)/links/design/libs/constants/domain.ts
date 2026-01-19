/**
 * 기본 도메인 (환경변수 또는 기본값)
 * NEXT_PUBLIC_BASE_URL이 설정되어 있으면 사용, 없으면 기본값 사용
 */
export const BASE_DOMAIN =
    process.env.NEXT_PUBLIC_BASE_URL || "https://vooda.co.kr";

/**
 * 링크 URL을 생성합니다.
 * 기본 도메인 + links/[id] 경로로 구성됩니다.
 * @param linkId 링크 ID
 * @returns 전체 링크 URL (예: https://vooda.co.kr/links/1234567890)
 */
export function getLinkUrl(linkId: string): string {
    return `${BASE_DOMAIN}/links/${linkId}`;
}
