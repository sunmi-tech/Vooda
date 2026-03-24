"use client";

import type { ReactNode } from "react";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import NavBar from "../_components/NavBar";
import Footer from "../_components/Footer";
import TopButton from "../_components/ui/TopButton";
import StripeBanner from "../(main)/_components/StripeBanner";

const SCROLL_THRESHOLD = 60;

export default function AuthLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [bannerVisible, setBannerVisible] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      setBannerVisible(window.scrollY <= SCROLL_THRESHOLD);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // login 페이지와 signup/consent 페이지, account/deleting 페이지는 NavBar/Footer 없이 전체 화면 사용
  const isLoginPage = pathname === "/login";
  const isConsentPage = pathname?.startsWith("/signup/consent");
  const isDeletingPage = pathname?.startsWith("/account/deleting");

  if (isLoginPage || isConsentPage || isDeletingPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col flex-1">
      <div
        className={`fixed top-0 left-0 right-0 z-10 transition-transform duration-300 ${
          bannerVisible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <StripeBanner />
      </div>
      <NavBar bannerVisible={bannerVisible} />
      {/* fixed 배너 + 네비 높이만큼 여백 (main 레이아웃과 동일) */}
      <div
        className={`shrink-0 transition-[height] duration-300 ${
          bannerVisible ? "h-[108px] sm:h-[132px]" : "h-[64px] sm:h-[72px]"
        }`}
        aria-hidden
      />
      <main className="flex-1 bg-white">{children}</main>
      <TopButton />
      <Footer />
    </div>
  );
}
