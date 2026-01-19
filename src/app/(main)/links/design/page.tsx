import type { Metadata } from "next";
import LinkDesignPageClient from "./_components/LinkDesignPageClient";

export const metadata: Metadata = {
  title: "링크 디자인 | Vooda",
  description: "나만의 링크 페이지를 디자인하세요",
};

export default function LinkDesignPage() {
  return <LinkDesignPageClient />;
}
