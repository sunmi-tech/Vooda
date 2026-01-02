import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import NavBar from "./_components/NavBar";
import Footer from "./_components/Footer";
import Script from "next/script";

// next/font는 font를 가져오고 preload 및 최적화 해줌
const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["100", "300", "400", "500", "700", "900"],
  variable: "--font-noto-kr", // css 변수에 등록
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://vooda.co.kr"),
  title: "Vooda",
  description:
    "유튜브 영상과 채널을 키워드로 빠르게 검색하고 비교할 수 있는 도구입니다.",
  other: {
    "naver-site-verification": "80a014c9866e2706a32188bb755bfb10de76e1ec",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={notoSansKr.className}>
      <head>
        <head>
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
        </head>
      </head>
      <body className={`antialiased flex flex-col min-h-screen`}>
        <NavBar />
        <main className="flex-1 bg-muted-background">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
