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
      // CloudFront 도메인 추가 (환경 변수에서 가져오기)
      ...(process.env.NEXT_PUBLIC_CLOUDFRONT_DOMAIN
        ? [
            {
              protocol: "https" as const,
              hostname: process.env.NEXT_PUBLIC_CLOUDFRONT_DOMAIN,
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
