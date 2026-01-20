/**
 * URL을 절대 URL로 정규화합니다.
 * @param url 상대 또는 절대 URL
 * @returns 정규화된 절대 URL
 */
export function normalizeUrl(url: string): string {
  if (!url) return "";

  // 이미 절대 URL인 경우 (http:// 또는 https://로 시작)
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  // //로 시작하는 경우 (프로토콜 상대 URL)
  if (url.startsWith("//")) {
    return `https:${url}`;
  }

  // /로 시작하는 경우는 상대 경로이므로 그대로 반환 (현재 도메인에 추가됨)
  // 그 외의 경우는 https://를 추가하여 절대 URL로 변환
  if (!url.startsWith("/")) {
    return `https://${url}`;
  }

  return url;
}

/**
 * 유튜브 video ID를 추출합니다.
 * @param url 유튜브 URL
 * @returns video ID 또는 null
 */
export function getYouTubeVideoId(url: string): string | null {
  if (!url) return null;

  // https://www.youtube.com/watch?v=VIDEO_ID
  const watchMatch = url.match(/[?&]v=([^&]+)/);
  if (watchMatch) return watchMatch[1];

  // https://youtu.be/VIDEO_ID
  const shortMatch = url.match(/youtu\.be\/([^?]+)/);
  if (shortMatch) return shortMatch[1];

  // https://www.youtube.com/embed/VIDEO_ID
  const embedMatch = url.match(/\/embed\/([^?]+)/);
  if (embedMatch) return embedMatch[1];

  return null;
}

/**
 * 틱톡 임베드 URL을 생성합니다.
 * @param url 틱톡 URL
 * @returns 임베드 URL 또는 null
 */
export function getTikTokEmbedUrl(url: string): string | null {
  if (!url) return null;

  // https://www.tiktok.com/@username/video/VIDEO_ID 형식
  const tiktokMatch = url.match(/tiktok\.com\/@[\w.-]+\/video\/(\d+)/);
  if (tiktokMatch) {
    return `https://www.tiktok.com/embed/v2/${tiktokMatch[1]}`;
  }

  // vm.tiktok.com 형식은 직접 링크로 처리
  if (url.includes("vm.tiktok.com") || url.includes("vt.tiktok.com")) {
    return null; // 직접 링크만 가능
  }

  return null;
}
