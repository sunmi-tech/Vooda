"use client";

import Script from "next/script";

export default function KakaoAdfit() {
  return (
    <>
    <div className="w-full text-center my-16">
      <ins
        className="kakao_ad_area"
        style={{ display: "none" }}
        data-ad-unit="DAN-Nj6QtniI0z5JjfH8"
        data-ad-width="728"
        data-ad-height="90"
      />
      <Script
        src="//t1.daumcdn.net/kas/static/ba.min.js"
        strategy="afterInteractive"
      />
      </div>
    </>
  );
}
