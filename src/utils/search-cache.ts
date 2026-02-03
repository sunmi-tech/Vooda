/**
 * YouTube 검색 결과 localStorage 캐시 (videos/channels 페이지 공용)
 * - 24시간 유효
 * - prefix로 "videos" / "channels" 구분
 */

const CACHE_DURATION_MS = 24 * 60 * 60 * 1000;

export function getSearchCacheKey(
  prefix: "videos" | "channels",
  q: string,
  filters: unknown,
  useDefaultKey: boolean
): string {
  return `${prefix}_${q}_${JSON.stringify(filters)}_${useDefaultKey}`;
}

// 별칭: getCacheKey는 getSearchCacheKey의 별칭입니다
export const getCacheKey = getSearchCacheKey;

export function getCachedSearchData<T>(
  cacheKey: string
): { data: T[]; timestamp: number } | null {
  if (typeof window === "undefined") return null;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (!cached) return null;
    const { data, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp < CACHE_DURATION_MS) return { data, timestamp };
    localStorage.removeItem(cacheKey);
    return null;
  } catch {
    return null;
  }
}

export function setCachedSearchData<T>(cacheKey: string, data: T[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      cacheKey,
      JSON.stringify({ data, timestamp: Date.now() })
    );
  } catch {
    // localStorage 용량 초과 등 에러 무시
  }
}
