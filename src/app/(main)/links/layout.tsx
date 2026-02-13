import Script from "next/script";
import type { ReactNode } from "react";

export default function LinksLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* 카카오맵 SDK */}
      <Script
        src="//dapi.kakao.com/v2/maps/sdk.js?appkey=b6df1162a72df79d6d3f5ba772873d73"
        strategy="lazyOnload"
      />
      {children}
    </>
  );
}
