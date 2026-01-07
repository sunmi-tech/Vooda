import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "YouTube 채널 검색 · 조회수 분석 | Vooda",
  description:
    "조회수, 업로드 날짜, 정렬 필터를 활용해 YouTube 채널을 검색하고 트렌드 채널을 분석해보세요.",
};

export default function ChannelsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

