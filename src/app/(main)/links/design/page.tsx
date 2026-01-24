import type { Metadata } from "next";
import LinkDesignPageClient from "@/app/(main)/links/design/_components/layout/LinkDesignPageClient";
import Test from "@/app/_components/test";

export const metadata: Metadata = {
  title: "링크 디자인 | Vooda",
  description: "나만의 링크 페이지를 디자인하세요",
};

// useSearchParams를 사용하므로 동적 렌더링 필요
export const dynamic = 'force-dynamic';

export default function LinkDesignPage() {
  return (
    <>
      {/* <Test /> */}
      <LinkDesignPageClient />
    </>
  );
}
