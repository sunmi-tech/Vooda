import YoutubeEmbed from "./_components/Youtube";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "YouTube API 키 발급 방법 | Vooda",
  description:
    "Vooda 서비스를 이용하기 위한 YouTube Data API 키 발급 방법을 단계별로 안내합니다.",
};

export default function ApiKeyPage() {
  return (
    <>
      <div className="mx-auto w-full max-w-[1000px] px-4 py-8">
        <h1 className="text-2xl font-bold">API 키 발급 받는 방법</h1>
        <p className="text-sm text-gray-500 mb-4">
          YouTube API 키 발급 받는 방법을 알려드립니다.
        </p>
        <YoutubeEmbed videoId="A648_dZBuV8" />
      </div>
    </>
  );
}
