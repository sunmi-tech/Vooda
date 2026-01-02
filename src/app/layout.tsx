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
        <Script id="gtm-script" strategy="beforeInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-PGRFHLLR');
          `}
        </Script>
      </head>
      <body className={`antialiased flex flex-col min-h-screen`}>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PGRFHLLR"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <NavBar />
        <main className="flex-1 bg-muted-background">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
