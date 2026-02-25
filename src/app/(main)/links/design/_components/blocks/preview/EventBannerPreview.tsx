import { BlockConfig } from "@/app/(main)/links/design/types/block";
import { getColorValue } from "@/app/(main)/links/design/libs/utils/color";

type EventBannerPreviewProps = {
  config?: BlockConfig;
  blockId?: string;
};

export default function EventBannerPreview({ config, blockId }: EventBannerPreviewProps) {
  const eventImageUrl = config?.imageUrl;
  const eventTitle = config?.title || "";
  const eventDescription = config?.description || "";
  const eventBadges = config?.badges || [];
  const eventLinkUrl = config?.linkUrl || "";

  const bannerContent = (
    <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-slate-200">
        {/* 이미지 */}
        {eventImageUrl ? (
          <>
            <img
              src={eventImageUrl}
              alt="이벤트 배너"
              className="w-full h-full object-cover"
            />
            {/* 오버레이 그라데이션 */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
            <span className="text-gray-600 text-xs font-medium">이벤트 이미지</span>
          </div>
        )}

        {/* 콘텐츠 */}
        <div className="absolute bottom-0 left-0 right-0 p-4 space-y-1">
          {/* 뱃지들 */}
          {eventBadges.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {eventBadges.map((badge, index) => (
                <span
                  key={index}
                  className="px-2 py-1 rounded text-xs font-medium text-white"
                  style={{ backgroundColor: getColorValue(badge.color) }}
                >
                  {badge.text || "뱃지"}
                </span>
              ))}
            </div>
          )}

          {/* 제목 */}
          {eventTitle && (
            <h3 className="text-white text-base font-semibold drop-shadow">
              {eventTitle}
            </h3>
          )}

          {/* 설명 */}
          {eventDescription && (
            <p className="text-white/90 text-sm drop-shadow line-clamp-2 mt-0.5">
              {eventDescription}
            </p>
          )}
        </div>
      </div>
  );

  // 링크가 있으면 클릭 가능하도록 감싸기
  if (eventLinkUrl && blockId) {
    return (
      <div className="px-4" data-searchable={eventTitle ? "true" : undefined}>
        <a
          href={`/go/${blockId}`}
          className="block w-full cursor-pointer"
        >
          {bannerContent}
        </a>
      </div>
    );
  }

  return (
    <div className="px-4" data-searchable={eventTitle ? "true" : undefined}>
      {bannerContent}
    </div>
  );
}
