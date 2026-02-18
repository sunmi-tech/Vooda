import { BlockConfig } from "@/app/(main)/links/design/types/block";
import { normalizeUrl } from "@/app/(main)/links/design/libs/utils/url";

type ImagePreviewProps = {
  config?: BlockConfig;
  blockId?: string;
};

import { useState } from "react";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";

export default function ImagePreview({ config, blockId }: ImagePreviewProps) {
  const images = config?.images || [];
  // 기존 호환성을 위해 imageUrl이 있으면 배열로 변환
  const legacyImage = config?.imageUrl
    ? [{ imageUrl: config.imageUrl, title: config.title || "", linkUrl: config.linkUrl || "" }]
    : [];
  const allImages = images.length > 0 ? images : legacyImage;
  const imageType = config?.imageType || "default";
  const imageGridCols = config?.imageGridCols || 2;
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [showMore, setShowMore] = useState(false);

  if (allImages.length === 0) {
    return (
      <div className="px-4">
        <div className="w-full aspect-video bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center rounded-lg">
          <span className="text-gray-600 text-xs font-medium">이미지</span>
        </div>
      </div>
    );
  }

  const hasTitle = allImages.some((img) => img.title);

  // 기본형 렌더링
  if (imageType === "default") {
    const gridColsClass = imageGridCols === 1 ? "grid-cols-1" : imageGridCols === 2 ? "grid-cols-2" : "grid-cols-3";
    
    return (
      <div className="px-4" data-searchable={hasTitle ? "true" : undefined}>
        <div className={`grid ${gridColsClass} gap-3`}>
          {allImages.map((image, index) => {
            const imageContent = (
              <div className="w-full space-y-2">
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
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">
                      {image.title}
                    </h3>
                  </div>
                )}
              </div>
            );

            // 링크가 있으면 클릭 가능하도록 감싸기
            if (image.linkUrl && blockId) {
              return (
                <a
                  key={index}
                  href={`/go/${blockId}?item=${index}`}
                  className="block"
                >
                  {imageContent}
                </a>
              );
            }

            return <div key={index}>{imageContent}</div>;
          })}
        </div>
      </div>
    );
  }

  // 슬라이드형 렌더링
  if (imageType === "slide") {
    const itemsPerPage = imageGridCols; // 그리드 열 수만큼씩 표시
    const totalPages = Math.ceil(allImages.length / itemsPerPage);
    const currentPage = Math.floor(currentSlideIndex / itemsPerPage);
    const startIndex = currentPage * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, allImages.length);
    const visibleImages = allImages.slice(startIndex, endIndex);
    const hasMultiplePages = totalPages > 1;
    const gridColsClass = imageGridCols === 1 ? "grid-cols-1" : imageGridCols === 2 ? "grid-cols-2" : "grid-cols-3";

    const handlePrev = () => {
      const newPage = currentPage === 0 ? totalPages - 1 : currentPage - 1;
      setCurrentSlideIndex(newPage * itemsPerPage);
    };

    const handleNext = () => {
      const newPage = currentPage === totalPages - 1 ? 0 : currentPage + 1;
      setCurrentSlideIndex(newPage * itemsPerPage);
    };

    const goToPage = (pageIndex: number) => {
      setCurrentSlideIndex(pageIndex * itemsPerPage);
    };

    return (
      <div className="px-4" data-searchable={hasTitle ? "true" : undefined}>
        <div className="relative">
          {/* 이미지 그리드 */}
          <div className={`grid ${gridColsClass} gap-3 relative`}>
            {visibleImages.map((image, index) => {
              const actualIndex = startIndex + index;
              const imageContent = (
                <div className="w-full space-y-2">
                  {/* 이미지 */}
                  {image.imageUrl ? (
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden border border-slate-200">
                      <img
                        src={image.imageUrl}
                        alt={image.title || `이미지 ${actualIndex + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-full aspect-square bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center rounded-lg border border-slate-200">
                      <span className="text-purple-600 text-xs font-medium">이미지</span>
                    </div>
                  )}

                  {/* 제목 */}
                  {image.title && (
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">
                        {image.title}
                      </h3>
                    </div>
                  )}
                </div>
              );

              if (image.linkUrl && blockId) {
                return (
                  <a
                    key={actualIndex}
                    href={`/go/${blockId}?item=${actualIndex}`}
                    className="block"
                  >
                    {imageContent}
                  </a>
                );
              }

              return <div key={actualIndex}>{imageContent}</div>;
            })}
          </div>

          {/* 슬라이드 네비게이션 버튼 */}
          {hasMultiplePages && (
            <>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  handlePrev();
                }}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition-colors z-10"
                aria-label="이전 페이지"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  handleNext();
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition-colors z-10"
                aria-label="다음 페이지"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              {/* 인디케이터 */}
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                {Array.from({ length: totalPages }).map((_, pageIdx) => (
                  <button
                    key={pageIdx}
                    onClick={(e) => {
                      e.preventDefault();
                      goToPage(pageIdx);
                    }}
                    className={`h-1.5 rounded-full transition-all ${
                      pageIdx === currentPage ? "bg-white w-6" : "bg-white/50 w-1.5"
                    }`}
                    aria-label={`페이지 ${pageIdx + 1}로 이동`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 더보기형 렌더링
  if (imageType === "more") {
    // 이미지가 2개 이상일 때만 더보기 기능 활성화
    const hasMoreImages = allImages.length >= 2;
    const initialCount = imageGridCols === 1 ? 1 : imageGridCols === 2 ? 2 : 3;
    const visibleImages = showMore ? allImages : allImages.slice(0, initialCount);
    const gridColsClass = imageGridCols === 1 ? "grid-cols-1" : imageGridCols === 2 ? "grid-cols-2" : "grid-cols-3";

    return (
      <div className="px-4" data-searchable={hasTitle ? "true" : undefined}>
        <div className="space-y-3">
          <div className={`grid ${gridColsClass} gap-3`}>
            {visibleImages.map((image, index) => {
              const imageContent = (
                <div className="w-full space-y-2">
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

                  {/* 제목 */}
                  {image.title && (
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">
                        {image.title}
                      </h3>
                    </div>
                  )}
                </div>
              );

              if (image.linkUrl && blockId) {
                return (
                  <a
                    key={index}
                    href={`/go/${blockId}?item=${index}`}
                    className="block"
                  >
                    {imageContent}
                  </a>
                );
              }

              return <div key={index}>{imageContent}</div>;
            })}
          </div>

          {/* 더보기 버튼 - 이미지가 2개 이상일 때만 표시 */}
          {hasMoreImages && !showMore && (
            <button
              onClick={() => setShowMore(true)}
              className="w-full py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 transition-colors flex items-center justify-center gap-1 text-sm font-medium text-slate-700"
            >
              더보기
              <ChevronDown className="h-4 w-4" />
            </button>
          )}

          {/* 접기 버튼 */}
          {hasMoreImages && showMore && (
            <button
              onClick={() => setShowMore(false)}
              className="w-full py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 transition-colors flex items-center justify-center gap-1 text-sm font-medium text-slate-700"
            >
              접기
              <ChevronDown className="h-4 w-4 rotate-180" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return null;
}
