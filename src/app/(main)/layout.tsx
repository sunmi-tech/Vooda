"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import NavBar from "../_components/NavBar";
import Footer from "../_components/Footer";
import TopButton from "../_components/ui/TopButton";
import Provider from "../provider";

export default function MainLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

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
      {/* <Provider> */}
      <NavBar />
      {/* </Provider> */}
      <main className="flex-1 bg-muted-background pt-14">{children}</main>
      <TopButton />
      <Footer />
    </div>
  );
}
