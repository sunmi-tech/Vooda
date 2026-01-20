import { BlockColor, BlockConfig } from "@/app/(main)/links/design/types/block";
import { getColorValue } from "@/app/(main)/links/design/libs/utils/color";

type EventBannerPreviewProps = {
  config?: BlockConfig;
};

export default function EventBannerPreview({ config }: EventBannerPreviewProps) {
  const eventImageUrl = config?.imageUrl;
  const eventTitle = config?.title || "";
  const eventDescription = config?.description || "";
  const eventBadges = config?.badges || [];

  return (
    <div className="relative w-full">
      {/* 이미지 */}
      {eventImageUrl ? (
        <div className="relative w-full aspect-video">
          <img
            src={eventImageUrl}
            alt="이벤트 배너"
            className="w-full h-full object-cover"
          />
          {/* 오버레이 그라데이션 */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        </div>
      ) : (
        <div className="w-full aspect-video bg-gradient-to-r from-orange-400 to-orange-500" />
      )}

      {/* 콘텐츠 */}
      <div className="absolute bottom-0 left-0 right-0 p-4 space-y-2">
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
          <p className="text-white/90 text-sm drop-shadow line-clamp-2">
            {eventDescription}
          </p>
        )}
      </div>
    </div>
  );
}
