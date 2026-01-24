import { BlockConfig } from "@/app/(main)/links/design/types/block";
import { getYouTubeVideoId, getTikTokEmbedUrl } from "@/app/(main)/links/design/libs/utils/url";

type VideoPreviewProps = {
  config?: BlockConfig;
};

export default function VideoPreview({ config }: VideoPreviewProps) {
  const videoUrl = config?.videoUrl;

  if (!videoUrl) {
    return (
      <div className="px-4 py-2">
        <div className="w-full aspect-video bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center rounded-lg">
          <span className="text-red-600 text-xs font-medium">동영상 URL을 입력하세요</span>
        </div>
      </div>
    );
  }

  const youtubeVideoId = getYouTubeVideoId(videoUrl);
  const tiktokEmbedUrl = getTikTokEmbedUrl(videoUrl);

  if (youtubeVideoId) {
    return (
      <div className="px-4 py-2">
        <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-slate-200">
          <iframe
            src={`https://www.youtube.com/embed/${youtubeVideoId}?vq=hd720`}
            title="YouTube video"
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    );
  }

  if (tiktokEmbedUrl) {
    return (
      <div className="px-4 py-2">
        <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-slate-200">
          <iframe
            src={tiktokEmbedUrl}
            title="TikTok video"
            className="absolute inset-0 h-full w-full"
            allow="encrypted-media"
            allowFullScreen
          />
        </div>
      </div>
    );
  }

  // URL이 있지만 파싱되지 않은 경우 (vm.tiktok.com 등)
  if (videoUrl.includes("tiktok.com") || videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be")) {
    return (
      <div className="px-4 py-2">
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full aspect-video bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center rounded-lg border border-slate-200 hover:opacity-80 transition-opacity"
        >
          <span className="text-red-600 text-xs font-medium">동영상 보기</span>
        </a>
      </div>
    );
  }

  return (
    <div className="px-4 py-2">
      <div className="w-full aspect-video bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center rounded-lg border border-slate-200">
        <span className="text-red-600 text-xs font-medium">올바른 동영상 URL을 입력하세요</span>
      </div>
    </div>
  );
}
