"use client";

import type { ReactNode } from "react";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import NavBar from "../_components/NavBar";
import Footer from "../_components/Footer";
import TopButton from "../_components/ui/TopButton";
import StripeBanner from "./_components/StripeBanner";
import Share from "./_components/Share";
import FloatingQuickActions from "./_components/FloatingQuickActions";

const SCROLL_THRESHOLD = 60;

export default function MainLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [bannerVisible, setBannerVisible] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      setBannerVisible(window.scrollY <= SCROLL_THRESHOLD);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // /links/[id] 경로에서는 header/footer 숨기기 (analytics, instagram 제외)
  const isLinkPage =
    pathname?.startsWith("/links/") &&
    pathname !== "/links/design" &&
    pathname !== "/links/manage" &&
    pathname !== "/links/instagram" &&
    pathname !== "/links/instagram/dm" &&
    pathname !== "/links/instagram/raffle" &&
    !pathname?.startsWith("/links/anaylitics");

  if (isLinkPage) {
    return (
      <div className="flex flex-col flex-1">
        <main className="flex-1 bg-white">{children}</main>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1">
      <div
        className={`fixed top-0 left-0 right-0 z-10 transition-transform duration-300 ${bannerVisible ? "translate-y-0" : "-translate-y-full"
          }`}
      >
        <StripeBanner />
      </div>
      <NavBar bannerVisible={bannerVisible} />
      {/* fixed 배너 + 네비 높이만큼 여백 (모바일은 실측에 맞춰 sm보다 촘촘히) */}
      <div
        className={`shrink-0 transition-[height] duration-300 ${bannerVisible ? "h-[108px] sm:h-[132px]" : "h-[64px] sm:h-[72px]"
          }`}
        aria-hidden
      />
      <main className="flex-1 bg-white">{children}</main>
      {/* 메인 페이지(/)에서만 Share 표시 */}
      {/* {pathname === "/" && (
        <div className="fixed right-20 top-[300px] z-20 -translate-y-1/2 hidden lg:block">
          <Share />
        </div>
      )} */}
      {/* 영상/채널 검색 페이지에서 Quick actions 표시 */}
      {(pathname === "/videos" || pathname === "/channels") && (
        <FloatingQuickActions />
      )}
      <TopButton />
      <Footer />
    </div>
  );
}
