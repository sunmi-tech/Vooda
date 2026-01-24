import { BlockConfig } from "@/app/(main)/links/design/types/block";
import { normalizeUrl } from "@/app/(main)/links/design/libs/utils/url";

type ImagePreviewProps = {
  config?: BlockConfig;
};

export default function ImagePreview({ config }: ImagePreviewProps) {
  const images = config?.images || [];
  // 기존 호환성을 위해 imageUrl이 있으면 배열로 변환
  const legacyImage = config?.imageUrl
    ? [{ imageUrl: config.imageUrl, title: config.title || "", linkUrl: config.linkUrl || "" }]
    : [];
  const allImages = images.length > 0 ? images : legacyImage;

  if (allImages.length === 0) {
    return (
      <div className="px-4 py-2">
        <div className="w-full aspect-video bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center rounded-lg">
          <span className="text-gray-600 text-xs font-medium">이미지</span>
        </div>
      </div>
    );
  }

  const hasTitle = allImages.some((img) => img.title);
  
  return (
    <div className="px-4 py-2" data-searchable={hasTitle ? "true" : undefined}>
      <div className="flex gap-3">
        {allImages.map((image, index) => {
          const imageContent = (
            <div className="flex-1 min-w-0 space-y-2">
              {/* 이미지 */}
              {image.imageUrl ? (
                <div className="relative w-full aspect-square rounded-lg overflow-hidden border border-slate-200">
                  <img
                    src={image.imageUrl}
                    alt={image.title || `이미지 ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-full aspect-square bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center rounded-lg border border-slate-200">
                  <span className="text-purple-600 text-xs font-medium">이미지</span>
                </div>
              )}

              {/* 제목 (이미지 밑에 표시) */}
              {image.title && (
                <div className="min-h-[1.5rem]">
                  <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">
                    {image.title}
                  </h3>
                </div>
              )}
              {!image.title && <div className="min-h-[1.5rem]"></div>}
            </div>
          );

          // 링크가 있으면 클릭 가능하도록 감싸기
          if (image.linkUrl) {
            const normalizedUrl = normalizeUrl(image.linkUrl);
            return (
              <a
                key={index}
                href={normalizedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-0"
                onClick={(e) => {
                  // 상대 경로인 경우 기본 동작 방지하고 새 창에서 열기
                  if (image.linkUrl?.startsWith("/")) {
                    e.preventDefault();
                    window.open(image.linkUrl, "_blank", "noopener,noreferrer");
                  }
                }}
              >
                {imageContent}
              </a>
            );
          }

          return <div key={index} className="flex-1 min-w-0">{imageContent}</div>;
        })}
      </div>
    </div>
  );
}
