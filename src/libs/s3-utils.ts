import { S3Client, CopyObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

// S3 클라이언트 초기화
const s3Client = new S3Client({
  region: process.env.AWS_REGION || "ap-northeast-2",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

const bucketName = process.env.AWS_S3_BUCKET_NAME || "";
const cloudFrontDomain = process.env.AWS_CLOUDFRONT_DOMAIN || "";

/**
 * CloudFront URL에서 S3 키를 추출합니다.
 * @param url CloudFront URL (예: https://domain.cloudfront.net/userId/file.webp)
 * @returns S3 키 (예: userId/file.webp) 또는 null
 */
export function extractS3KeyFromUrl(url: string): string | null {
  if (!url || typeof url !== "string") return null;
  
  try {
    // CloudFront URL에서 키 추출
    if (url.includes(cloudFrontDomain)) {
      const urlObj = new URL(url);
      // 첫 번째 슬래시 제거
      return urlObj.pathname.substring(1);
    }
    
    // S3 직접 URL에서 키 추출
    if (url.includes(".s3.") || url.includes("s3.amazonaws.com")) {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split("/");
      // 버킷 이름 제거하고 키만 추출
      const bucketIndex = pathParts.findIndex((part) => part.includes("s3"));
      if (bucketIndex >= 0 && bucketIndex < pathParts.length - 1) {
        return pathParts.slice(bucketIndex + 1).join("/");
      }
      // 버킷 이름이 없는 경우
      return urlObj.pathname.substring(1);
    }
    
    return null;
  } catch {
    return null;
  }
}

/**
 * tmp 경로인지 확인합니다.
 * @param key S3 키
 * @returns tmp 경로 여부
 */
export function isTempPath(key: string): boolean {
  return key.startsWith("tmp/");
}

/**
 * tmp 경로를 uploads 경로로 변환합니다.
 * @param tmpKey tmp 경로 (예: tmp/userId/file.webp)
 * @returns uploads 경로 (예: uploads/userId/file.webp)
 */
export function convertTempToUploads(tmpKey: string): string {
  return tmpKey.replace(/^tmp\//, "uploads/");
}

/**
 * S3에서 파일을 복사합니다.
 * @param sourceKey 원본 키
 * @param destKey 대상 키
 * @returns 성공 여부
 */
export async function copyS3Object(
  sourceKey: string,
  destKey: string
): Promise<boolean> {
  try {
    const command = new CopyObjectCommand({
      Bucket: bucketName,
      CopySource: `${bucketName}/${sourceKey}`,
      Key: destKey,
    });

    await s3Client.send(command);
    return true;
  } catch (error) {
    console.error("S3 파일 복사 오류:", error);
    return false;
  }
}

/**
 * S3에서 파일을 삭제합니다.
 * @param key 삭제할 키
 * @returns 성공 여부
 */
export async function deleteS3Object(key: string): Promise<boolean> {
  try {
    const command = new DeleteObjectCommand({
      Bucket: bucketName,
      Key: key,
    });

    await s3Client.send(command);
    return true;
  } catch (error) {
    console.error("S3 파일 삭제 오류:", error);
    return false;
  }
}

/**
 * tmp 파일을 uploads로 이동합니다.
 * @param tmpKey tmp 경로의 키
 * @returns 새로운 CloudFront URL 또는 null
 */
export async function moveTempToUploads(tmpKey: string): Promise<string | null> {
  if (!isTempPath(tmpKey)) {
    return null;
  }

  const uploadsKey = convertTempToUploads(tmpKey);

  // 1. CopyObject: tmp → uploads
  const copySuccess = await copyS3Object(tmpKey, uploadsKey);
  if (!copySuccess) {
    return null;
  }

  // 2. DeleteObject: tmp 삭제
  await deleteS3Object(tmpKey);

  // 3. 새로운 CloudFront URL 반환
  return `https://${cloudFrontDomain}/${uploadsKey}`;
}

/**
 * 객체에서 모든 이미지 URL을 재귀적으로 추출합니다.
 * @param obj 추출할 객체
 * @param urls 추출된 URL 배열 (재귀 호출용)
 * @returns 이미지 URL 배열
 */
export function extractImageUrls(obj: any, urls: string[] = []): string[] {
  if (!obj || typeof obj !== "object") {
    return urls;
  }

  if (Array.isArray(obj)) {
    obj.forEach((item) => {
      extractImageUrls(item, urls);
    });
    return urls;
  }

  // 이미지 URL 필드 확인
  const imageFields = [
    "imageUrl",
    "profile_image_url",
    "linkButtonImage",
    "thumbnail_url",
  ];

  for (const [key, value] of Object.entries(obj)) {
    if (imageFields.includes(key) && typeof value === "string" && value) {
      urls.push(value);
    } else if (typeof value === "object" && value !== null) {
      extractImageUrls(value, urls);
    }
  }

  return urls;
}
