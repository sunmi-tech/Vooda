import type { Metadata } from "next";
import "@fontsource/pretendard";
import "@fontsource/pretendard/700.css";
import "@fontsource/pretendard/800.css";
import "./globals.css";
import Script from "next/script";
import Providers from "./provider";

export const metadata: Metadata = {
  metadataBase: new URL("https://vooda.co.kr"),
  title: "Vooda",
  description:
    "유튜브 영상과 채널을 키워드로 빠르게 검색하고 비교할 수 있는 도구입니다.",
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
