import { BlockConfig } from "@/app/(main)/links/design/types/block";
import { normalizeUrl } from "@/app/(main)/links/design/libs/utils/url";

type PurchaseLinkPreviewProps = {
  config?: BlockConfig;
};

export default function PurchaseLinkPreview({ config }: PurchaseLinkPreviewProps) {
  const purchaseItems = config?.purchaseItems || [];

  if (purchaseItems.length === 0) {
    return (
      <div className="px-4 py-2">
        <div className="w-full aspect-video bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center rounded-lg border border-slate-200">
          <span className="text-orange-600 text-xs font-medium">구매 링크 아이템을 추가하세요</span>
        </div>
      </div>
    );
  }

  const hasTitle = purchaseItems.some((item) => item.title);
  
  return (
    <div className="px-4 py-2" data-searchable={hasTitle ? "true" : undefined}>
      <div className="flex gap-3">
        {purchaseItems.map((item, index) => {
          const itemContent = (
            <div className="flex-1 min-w-0 space-y-2">
              {/* 이미지 */}
              {item.imageUrl ? (
                <div className="relative w-full aspect-square rounded-lg overflow-hidden border border-slate-200">
                  <img
                    src={item.imageUrl}
                    alt={item.title || `구매 링크 ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-full aspect-square bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center rounded-lg border border-slate-200">
                  <span className="text-orange-600 text-xs font-medium">이미지</span>
                </div>
              )}
              
              {/* 제목 (이미지 밑에 표시) */}
              {item.title && (
                <div className="min-h-[1.25rem]">
                  <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">
                    {item.title}
                  </h3>
                </div>
              )}
              {!item.title && <div className="min-h-[1.25rem]"></div>}
              
              {/* 가격 정보 */}
              <div className="space-y-1">
                {item.discountPrice && (
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-slate-900">
                      {item.discountPrice}
                    </span>
                    {item.price && (
                      <span className="text-xs text-slate-400 line-through">
                        {item.price}
                      </span>
                    )}
                  </div>
                )}
                {!item.discountPrice && item.price && (
                  <div>
                    <span className="text-base font-bold text-slate-900">
                      {item.price}
                    </span>
                  </div>
                )}
                {!item.discountPrice && !item.price && <div className="min-h-[1.5rem]"></div>}
              </div>
            </div>
          );

          // 링크가 있으면 클릭 가능하도록 감싸기
          if (item.linkUrl) {
            const normalizedUrl = normalizeUrl(item.linkUrl);
            return (
              <a
                key={index}
                href={normalizedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-0"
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

          return <div key={index} className="flex-1 min-w-0">{itemContent}</div>;
        })}
      </div>
    </div>
  );
}
