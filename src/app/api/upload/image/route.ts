import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v4 as uuidv4 } from "uuid";
import sharp from "sharp";

// S3 클라이언트 초기화
const s3Client = new S3Client({
  region: process.env.AWS_REGION || "ap-northeast-2",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

/**
 * POST /api/upload/image
 * 이미지를 S3에 업로드하고 CloudFront URL을 반환합니다.
 */
export async function POST(req: NextRequest) {
  try {
    // 인증 확인
    const token = await getToken({
      req: req as Parameters<typeof getToken>[0]["req"],
      secret: process.env.NEXTAUTH_SECRET,
    });

    const userId = (token as { userId?: string } | null)?.userId;
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    // 환경 변수 확인
    const bucketName = process.env.AWS_S3_BUCKET_NAME;
    const cloudFrontDomain = process.env.AWS_CLOUDFRONT_DOMAIN;

    if (!bucketName || !cloudFrontDomain) {
      return NextResponse.json(
        { error: "AWS 설정이 완료되지 않았습니다." },
        { status: 500 }
      );
    }

    // 쿼리 파라미터에서 임시 파일 여부 확인
    const { searchParams } = new URL(req.url);
    const isTemp = searchParams.get("temp") === "true";

    // FormData에서 파일 가져오기
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "파일이 제공되지 않았습니다." },
        { status: 400 }
      );
    }

    // 파일 타입 검증
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "이미지 파일만 업로드 가능합니다." },
        { status: 400 }
      );
    }

    // 파일 크기 제한 (10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "파일 크기는 10MB를 초과할 수 없습니다." },
        { status: 400 }
      );
    }

    // 파일을 ArrayBuffer로 변환
    const arrayBuffer = await file.arrayBuffer();
    const inputBuffer = Buffer.from(arrayBuffer);

    // 이미지 최적화: WebP 변환, 리사이즈, EXIF 제거
    let optimizedBuffer: Buffer;
    try {
      const image = sharp(inputBuffer);
      const metadata = await image.metadata();

      // 가로 최대 1200px로 리사이즈 (비율 유지)
      const maxWidth = 1200;
      const width = metadata.width && metadata.width > maxWidth ? maxWidth : metadata.width;

      optimizedBuffer = await image
        .resize(width, undefined, {
          withoutEnlargement: true, // 원본보다 크게 만들지 않음
          fit: "inside", // 비율 유지하며 리사이즈
        })
        .webp({
          quality: 75, // 품질 70~80 사이 (75로 설정)
          effort: 4, // 압축 속도 (0-6, 4가 균형)
        })
        .withMetadata({}) // EXIF 메타데이터 제거 (빈 객체로 모든 메타데이터 제거)
        .toBuffer();
    } catch (error) {
      console.error("이미지 최적화 오류:", error);
      return NextResponse.json(
        { error: "이미지 처리 중 오류가 발생했습니다." },
        { status: 500 }
      );
    }

    // 파일명 생성 (항상 .webp 확장자)
    // 임시 파일은 tmp/ 폴더에 저장 (Lifecycle Rule로 1일 후 자동 삭제)
    const fileName = isTemp
      ? `tmp/${userId}/${uuidv4()}.webp`
      : `${userId}/${uuidv4()}.webp`;

    // Presigned URL 생성 (15분 유효)
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: fileName,
      ContentType: "image/webp",
      CacheControl: "max-age=31536000", // 1년 캐시
    });

    const presignedUrl = await getSignedUrl(s3Client, command, {
      expiresIn: 900, // 15분
    });

    // 최적화된 이미지 크기
    const optimizedSize = optimizedBuffer.length;

    // CloudFront URL 생성 (이미지를 가져올 때 사용)
    const cloudFrontUrl = `https://${cloudFrontDomain}/${fileName}`;

    return NextResponse.json({
      presignedUrl,
      url: cloudFrontUrl, // 최종 CloudFront URL (이미지를 가져올 때 사용)
      key: fileName,
      isTemp, // 임시 파일 여부
      optimizedBuffer: Array.from(optimizedBuffer), // 최적화된 이미지 데이터 (클라이언트에서 업로드용)
      size: optimizedSize,
    });
  } catch (error) {
    console.error("이미지 업로드 오류:", error);
    const message =
      error instanceof Error ? error.message : "이미지 업로드 중 오류가 발생했습니다.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
