import YoutubeEmbed from "./_components/Youtube";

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
