/**
 * 이미지를 S3에 업로드하고 CloudFront URL을 반환하는 유틸리티 함수
 */

export interface UploadImageResponse {
  url: string;
  key: string;
}

export interface UploadImageError {
  error: string;
}

/**
 * 이미지 파일을 S3에 업로드합니다 (Presigned URL 사용).
 * @param file 업로드할 이미지 파일
 * @param isTemp 임시 파일 여부 (기본값: true, 저장 시 uploads로 이동)
 * @returns CloudFront URL 또는 에러 메시지
 */
export async function uploadImage(
  file: File,
  isTemp: boolean = true
): Promise<UploadImageResponse | UploadImageError> {
  try {
    // 1. 서버에서 이미지 최적화 및 Presigned URL 받기
    const formData = new FormData();
    formData.append("file", file);

    const apiUrl = isTemp ? "/api/upload/image?temp=true" : "/api/upload/image";
    const response = await fetch(apiUrl, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      return { error: error.error || "이미지 업로드에 실패했습니다." };
    }

    const data = await response.json();
    const { presignedUrl, url, key, optimizedBuffer } = data;

    // 2. 최적화된 이미지를 Presigned URL로 직접 S3에 업로드
    const optimizedBlob = new Blob([new Uint8Array(optimizedBuffer)], {
      type: "image/webp",
    });

    const uploadResponse = await fetch(presignedUrl, {
      method: "PUT",
      body: optimizedBlob,
      headers: {
        "Content-Type": "image/webp",
      },
    });

    if (!uploadResponse.ok) {
      return { error: "S3 업로드에 실패했습니다." };
    }

    // 3. 최종 S3 URL 반환
    return { url, key };
  } catch (error) {
    console.error("이미지 업로드 오류:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "이미지 업로드 중 오류가 발생했습니다.",
    };
  }
}

/**
 * CloudFront URL인지 확인합니다.
 * @param url 확인할 URL
 * @returns CloudFront URL 여부
 */
export function isCloudFrontUrl(url: string): boolean {
  const cloudFrontDomain = process.env.NEXT_PUBLIC_CLOUDFRONT_DOMAIN;
  if (!cloudFrontDomain) return false;
  return url.includes(cloudFrontDomain);
}

/**
 * Base64 데이터 URL인지 확인합니다.
 * @param url 확인할 URL
 * @returns Base64 데이터 URL 여부
 */
export function isBase64DataUrl(url: string): boolean {
  return url.startsWith("data:image/");
}
