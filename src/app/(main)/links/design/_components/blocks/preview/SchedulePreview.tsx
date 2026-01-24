import { BlockConfig } from "@/app/(main)/links/design/types/block";
import { formatDate, calculateDDay } from "@/app/(main)/links/design/libs/utils/date";
import { normalizeUrl } from "@/app/(main)/links/design/libs/utils/url";

type SchedulePreviewProps = {
  config?: BlockConfig;
};

export default function SchedulePreview({ config }: SchedulePreviewProps) {
  const scheduleItems = config?.scheduleItems || [];

  if (scheduleItems.length === 0) {
    return (
      <div className="px-4 py-2">
        <div className="text-center text-slate-400 text-sm">
          일정을 추가해주세요
        </div>
      </div>
    );
  }

  // 가장 가까운 미래 일정 찾기
  const findNearestFutureItem = (): number | null => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    type NearestItem = { date: Date; index: number };
    let nearestItem: NearestItem | null = null;
    
    for (let index = 0; index < scheduleItems.length; index++) {
      const item = scheduleItems[index];
      if (!item.openDateTime) continue;
      
      try {
        const itemDate = new Date(item.openDateTime);
        itemDate.setHours(0, 0, 0, 0);
        
        // 미래 일정만 고려
        if (itemDate >= today) {
          if (!nearestItem || itemDate < nearestItem.date) {
            nearestItem = { date: itemDate, index };
          }
        }
      } catch {
        // 날짜 파싱 실패 시 무시
      }
    }
    
    if (nearestItem === null) {
      return null;
    }
    return nearestItem.index;
  };

  const nearestFutureIndex = findNearestFutureItem();

  const hasName = scheduleItems.some((item) => item.name);
  
  return (
    <div className="px-4 py-2" data-searchable={hasName ? "true" : undefined}>
      <div className="relative">
        {/* 타임라인 */}
        {scheduleItems.map((item, index) => {
          const isLast = index === scheduleItems.length - 1;
          const dDay = calculateDDay(item.openDateTime);
          const isNearestFuture = index === nearestFutureIndex;
          
          const itemContent = (
            <div className="flex gap-3">
              {/* 타임라인 라인 */}
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-slate-400 border-2 border-white shadow-sm" />
                {!isLast && <div className="w-0.5 h-full bg-slate-200 mt-1" />}
              </div>

              {/* 내용 */}
              <div className="flex-1 pb-6">
                <div className="flex items-start gap-2 mb-1">
                  {item.name && (
                    <h3 className="text-sm font-semibold text-slate-900">
                      {item.name}
                    </h3>
                  )}
                  {dDay !== null && (
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${
                        isNearestFuture && dDay >= 0
                          ? "bg-red-100 text-red-700"
                          : dDay < 0
                          ? "bg-slate-100 text-slate-600"
                          : dDay <= 7
                          ? "bg-orange-100 text-orange-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {dDay < 0
                        ? `D+${Math.abs(dDay)}`
                        : dDay === 0
                        ? "D-DAY"
                        : `D-${dDay}`}
                    </span>
                  )}
                </div>
                <div className="space-y-0.5 text-xs text-slate-600">
                  {item.openDateTime && (
                    <div>오픈: {formatDate(item.openDateTime)}</div>
                  )}
                  {item.closeDateTime && (
                    <div>종료: {formatDate(item.closeDateTime)}</div>
                  )}
                </div>
              </div>
            </div>
          );

          if (item.linkUrl) {
            const normalizedUrl = normalizeUrl(item.linkUrl);
            return (
              <a
                key={index}
                href={normalizedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
                onClick={(e) => {
                  if (item.linkUrl?.startsWith("/")) {
                    e.preventDefault();
                    window.open(item.linkUrl, "_blank", "noopener,noreferrer");
                  }
                }}
              >
                {itemContent}
              </a>
            );
          }

          return <div key={index}>{itemContent}</div>;
        })}
      </div>
    </div>
  );
}
