import { useState } from "react";
import { BlockConfig } from "@/app/(main)/links/design/types/block";
import { getYouTubeVideoId, getTikTokEmbedUrl } from "@/app/(main)/links/design/libs/utils/url";

type VideoEditorProps = {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
};

export default function VideoEditor({ config, onChange }: VideoEditorProps) {
  const [urlError, setUrlError] = useState<string>("");

  const validateVideoUrl = (url: string): boolean => {
    if (!url) {
      setUrlError("");
      return true;
    }

    // 유튜브 URL 체크
    const youtubePatterns = [
      /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+/,
      /^https?:\/\/youtube\.com\/embed\/.+/,
    ];

    // 틱톡 URL 체크
    const tiktokPatterns = [
      /^https?:\/\/(www\.)?tiktok\.com\/.+/,
      /^https?:\/\/vm\.tiktok\.com\/.+/,
    ];

    const isYoutube = youtubePatterns.some((pattern) => pattern.test(url));
    const isTiktok = tiktokPatterns.some((pattern) => pattern.test(url));

    if (!isYoutube && !isTiktok) {
      setUrlError("유튜브 또는 틱톡 URL만 입력 가능합니다.");
      return false;
    }

    setUrlError("");
    return true;
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    if (validateVideoUrl(url)) {
      onChange({ ...config, videoUrl: url });
    } else {
      onChange({ ...config, videoUrl: url });
    }
  };

  const youtubeVideoId = config.videoUrl ? getYouTubeVideoId(config.videoUrl) : null;
  const tiktokEmbedUrl = config.videoUrl ? getTikTokEmbedUrl(config.videoUrl) : null;

  return (
    <div className="space-y-4">
      {/* 동영상 URL 입력 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          동영상 URL
        </label>
        <div className="space-y-2">
          <input
            type="url"
            value={config.videoUrl || ""}
            onChange={handleUrlChange}
            placeholder="URL을 입력하세요"
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 ${
              urlError ? "border-red-300 focus:border-red-400" : "border-slate-200"
            }`}
          />
          {urlError && (
            <p className="text-xs text-red-600">{urlError}</p>
          )}
        </div>
      </div>

      {/* 미리보기 */}
      {config.videoUrl && !urlError && (
        <div>
          <label className="mb-2 block text-xs font-medium text-slate-600">
            미리보기
          </label>
          <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-slate-200 bg-slate-100 min-h-[200px]">
            {youtubeVideoId ? (
              <iframe
                src={`https://www.youtube.com/embed/${youtubeVideoId}?vq=hd720`}
                title="YouTube video"
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : tiktokEmbedUrl ? (
              <iframe
                src={tiktokEmbedUrl}
                title="TikTok video"
                className="absolute inset-0 h-full w-full"
                allow="encrypted-media"
                allowFullScreen
              />
            ) : config.videoUrl.includes("tiktok.com") || config.videoUrl.includes("youtube.com") || config.videoUrl.includes("youtu.be") ? (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-sm text-slate-600">동영상 미리보기</span>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
