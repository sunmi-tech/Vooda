import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
      {
        protocol: "https",
        hostname: "yt3.ggpht.com",
      },
      // CloudFront 도메인 추가
      {
        protocol: "https",
        hostname: "d176l9ty1l397h.cloudfront.net",
      },
      // S3 직접 URL 허용 (CloudFront 설정 전까지 사용)
      {
        protocol: "https",
        hostname: "*.s3.*.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.amazonaws.com",
      },
      // Google 프로필 이미지
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      // 카카오 프로필 이미지
      {
        protocol: "https",
        hostname: "k.kakaocdn.net",
      },
      {
        protocol: "https",
        hostname: "dn.kakaocdn.net",
      },
    ],
  },
};

export default nextConfig;
