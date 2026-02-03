import type { Metadata } from "next";
import "@fontsource/pretendard";
import "@fontsource/pretendard/700.css";
import "@fontsource/pretendard/800.css";
import "./globals.css";
import Script from "next/script";
import Providers from "./provider";


export const metadata: Metadata = {
  metadataBase: new URL("https://vooda.co.kr"),
  title: "Vooda | 트렌드 콘텐츠 탐색과 멀티링크 관리 서비스",
  description:
    "Vooda는 YouTube 공개 데이터를 기반으로 트렌드 콘텐츠와 채널을 빠르게 탐색·비교하고, 여러 개의 콘텐츠와 외부 링크를 하나의 페이지로 정리해주는 서비스 입니다.",
  other: {
    "naver-site-verification": "80a014c9866e2706a32188bb755bfb10de76e1ec",
    "google-adsense-account": "ca-pub-3584287320683567",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`antialiased flex flex-col min-h-screen`}>
        {/* GA4 gtag */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-057PC1T7VC"
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-057PC1T7VC');
          `}
        </Script>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
