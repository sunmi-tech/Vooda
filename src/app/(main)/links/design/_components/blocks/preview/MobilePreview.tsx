"use client";

import { BlockType, BlockConfig, BlockColor } from "@/app/(main)/links/design/types/block";
import { ProfileValue, SNSPlatform } from "@/app/(main)/links/design/types/profile";
import { SNS_PLATFORMS } from "@/app/(main)/links/design/libs/constants/profile";
import Image from "next/image";
import {
  User,
  Phone,
  Mail,
  Globe,
  AlertCircle,
  Bell,
  Gift,
  Heart,
  Info,
  Megaphone,
  Star,
  Tag,
  TrendingUp,
  Zap,
  Search,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type MobilePreviewProps = {
  blocks: BlockType[];
  profile?: ProfileValue;
  blockConfigs?: Record<number, BlockConfig>;
};

export default function MobilePreview({
  blocks,
  profile,
  blockConfigs = {},
}: MobilePreviewProps) {
  return (
    <div className="flex items-center justify-center w-full h-full p-8">
      {/* 휴대폰 프레임 */}
      <div className="relative w-[375px] h-[812px] bg-slate-900 rounded-[3rem] p-2 shadow-2xl">
        {/* 노치 */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150px] h-[30px] bg-slate-900 rounded-b-3xl z-10" />
        
        {/* 화면 */}
        <div className="relative w-full h-full bg-white rounded-[2.5rem] overflow-hidden">
          {/* 상태바 */}
          <div className="h-12 bg-white flex items-center justify-between px-6 pt-2">
            <span className="text-xs font-semibold text-slate-900">9:41</span>
            <div className="flex items-center gap-1">
              <div className="w-4 h-2 border border-slate-900 rounded-sm" />
              <div className="w-1 h-1 bg-slate-900 rounded-full" />
            </div>
          </div>

          {/* 프로필 영역 */}
          {profile && (
            <div className="bg-white border-b border-slate-100">
              <div className="px-4 py-4">
                <div className="flex items-start gap-3">
                  {profile.imageUrl ? (
                    <div className="relative w-12 h-12 overflow-hidden rounded-md border border-slate-200 bg-slate-100 shrink-0">
                      <Image
                        src={profile.imageUrl}
                        alt="profile"
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-md bg-slate-100 border border-slate-200 shrink-0">
                      <User className="h-6 w-6 text-slate-600" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">
                      {profile.name || "페이지명"}
                    </p>
                    {profile.bio && (
                      <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                        {profile.bio}
                      </p>
                    )}
                  </div>
                </div>
                {/* SNS 아이콘들 */}
                {profile.snsUrls && Object.keys(profile.snsUrls).length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3 justify-center">
                    {Object.entries(profile.snsUrls).map(([platformKey, url]) => {
                      if (!url) return null;
                      const platform = SNS_PLATFORMS.find(
                        (p) => p.key === platformKey
                      );
                      if (!platform) return null;
                      
                      const handleClick = () => {
                        if (platformKey === "phone") {
                          window.open(`tel:${url}`, "_self");
                        } else if (platformKey === "email") {
                          window.open(`mailto:${url}`, "_self");
                        } else {
                          window.open(url, "_blank");
                        }
                      };

                      return (
                        <button
                          key={platformKey}
                          onClick={handleClick}
                          className="h-6 w-6 hover:opacity-70 transition-opacity flex items-center justify-center shrink-0"
                        >
                          {platform.isPhone ? (
                            <Phone className="h-3 w-3 text-slate-600" />
                          ) : platform.isEmail ? (
                            <Mail className="h-3 w-3 text-slate-600" />
                          ) : platform.isHomepage ? (
                            <Globe className="h-3 w-3 text-slate-600" />
                          ) : platform.icon ? (
                            <div className="relative h-3 w-3">
                              <Image
                                src={platform.icon}
                                alt={platform.label}
                                fill
                                sizes="20px"
                                className="object-contain"
                              />
                            </div>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 콘텐츠 영역 */}
          <div
            className={`overflow-y-auto bg-white ${
              profile ? "h-[calc(100%-7rem)]" : "h-[calc(100%-3rem)]"
            } [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]`}
          >
            {blocks.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-400 text-sm">
                블록을 추가해주세요
              </div>
            ) : (
              <div className="space-y-0 pb-4">
                {blocks.map((blockId, index) => (
                  <BlockPreview
                    key={`${blockId}-${index}`}
                    blockId={blockId}
                    config={blockConfigs[index]}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* 블록 미리보기 */
function BlockPreview({
  blockId,
  config,
}: {
  blockId: BlockType;
  config?: BlockConfig;
}) {
  const iconMap: Record<string, LucideIcon> = {
    Megaphone,
    Bell,
    Gift,
    Heart,
    Star,
    Tag,
    TrendingUp,
    Zap,
    AlertCircle,
    Info,
  };

  // 색상을 hex로 변환하는 함수
  const getColorValue = (color: BlockColor | string | undefined): string => {
    if (!color) return "#3b82f6"; // 기본 blue
    if (color.startsWith("#")) return color; // 이미 hex 색상인 경우
    
    const hexMap: Record<BlockColor, string> = {
      blue: "#3b82f6",
      orange: "#f97316",
      slate: "#64748b",
      purple: "#a855f7",
      emerald: "#10b981",
      red: "#ef4444",
      gray: "#6b7280",
      indigo: "#6366f1",
      amber: "#f59e0b",
    };
    return hexMap[color as BlockColor] || "#3b82f6";
  };
  const getBlockContent = () => {
    switch (blockId) {
      case "text":
        const textHeading = config?.heading || "";
        const textContent = config?.content || "";
        return (
          <div className="p-4 space-y-3">
            {textHeading && (
              <h3 className="text-base font-semibold text-slate-900">
                {textHeading}
              </h3>
            )}
            {textContent ? (
              <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
                {textContent}
              </p>
            ) : (
              <div className="space-y-2">
                <div className="h-3 bg-slate-100 rounded w-full" />
                <div className="h-3 bg-slate-100 rounded w-5/6" />
                <div className="h-3 bg-slate-100 rounded w-4/5" />
              </div>
            )}
          </div>
        );
      case "image":
        const images = config?.images || [];
        // 기존 호환성을 위해 imageUrl이 있으면 배열로 변환
        const legacyImage = config?.imageUrl
          ? [{ imageUrl: config.imageUrl, title: config.title || "", linkUrl: config.linkUrl || "" }]
          : [];
        const allImages = images.length > 0 ? images : legacyImage;

        if (allImages.length === 0) {
          return (
            <div className="p-4">
              <div className="w-full aspect-video bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center rounded-lg">
                <span className="text-purple-600 text-xs font-medium">이미지</span>
              </div>
            </div>
          );
        }

        // 링크 URL을 절대 URL로 변환하는 함수
        const normalizeUrl = (url: string): string => {
          if (!url) return "";
          
          // 이미 절대 URL인 경우 (http:// 또는 https://로 시작)
          if (url.startsWith("http://") || url.startsWith("https://")) {
            return url;
          }
          
          // //로 시작하는 경우 (프로토콜 상대 URL)
          if (url.startsWith("//")) {
            return `https:${url}`;
          }
          
          // /로 시작하는 경우는 상대 경로이므로 그대로 반환 (현재 도메인에 추가됨)
          // 그 외의 경우는 https://를 추가하여 절대 URL로 변환
          if (!url.startsWith("/")) {
            return `https://${url}`;
          }
          
          return url;
        };

        return (
          <div className="p-4">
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
      case "video":
        const videoUrl = config?.videoUrl;
        
        // 유튜브 video ID 추출
        const getYouTubeVideoId = (url: string): string | null => {
          if (!url) return null;
          
          // https://www.youtube.com/watch?v=VIDEO_ID
          const watchMatch = url.match(/[?&]v=([^&]+)/);
          if (watchMatch) return watchMatch[1];
          
          // https://youtu.be/VIDEO_ID
          const shortMatch = url.match(/youtu\.be\/([^?]+)/);
          if (shortMatch) return shortMatch[1];
          
          // https://www.youtube.com/embed/VIDEO_ID
          const embedMatch = url.match(/\/embed\/([^?]+)/);
          if (embedMatch) return embedMatch[1];
          
          return null;
        };

        // 틱톡 임베드 URL 생성
        const getTikTokEmbedUrl = (url: string): string | null => {
          if (!url) return null;
          
          // https://www.tiktok.com/@username/video/VIDEO_ID 형식
          const tiktokMatch = url.match(/tiktok\.com\/@[\w.-]+\/video\/(\d+)/);
          if (tiktokMatch) {
            return `https://www.tiktok.com/embed/v2/${tiktokMatch[1]}`;
          }
          
          // vm.tiktok.com 형식은 직접 링크로 처리
          if (url.includes("vm.tiktok.com") || url.includes("vt.tiktok.com")) {
            return null; // 직접 링크만 가능
          }
          
          return null;
        };

        if (!videoUrl) {
          return (
            <div className="p-4">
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
            <div className="p-4">
              <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-slate-200">
                <iframe
                  src={`https://www.youtube.com/embed/${youtubeVideoId}`}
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
            <div className="p-4">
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
            <div className="p-4">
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
          <div className="p-4">
            <div className="w-full aspect-video bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center rounded-lg border border-slate-200">
              <span className="text-red-600 text-xs font-medium">올바른 동영상 URL을 입력하세요</span>
            </div>
          </div>
        );
      case "search":
        return (
          <div className="p-4">
            <div className="relative">
              <input
                type="text"
                placeholder="검색어를 입력하세요"
                className="w-full h-12 rounded-lg border border-slate-200 bg-white px-4 pl-11 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                readOnly
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
            </div>
          </div>
        );
      case "ribbon-banner":
        const bannerColor = getColorValue(config?.color);
        const bannerText = config?.text || "띠배너";
        const bannerIconName = config?.icon || "Megaphone";
        const BannerIcon = iconMap[bannerIconName] || Megaphone;
        return (
          <div
            className="w-full h-10 flex items-center justify-start gap-2 px-4"
            style={{ backgroundColor: bannerColor }}
          >
            <BannerIcon className="h-4 w-4 text-white" />
            <span className="text-white text-xs font-medium">{bannerText}</span>
          </div>
        );
      case "event-banner":
        const eventImageUrl = config?.imageUrl;
        const eventTitle = config?.title || "";
        const eventDescription = config?.description || "";
        const eventBadges = config?.badges || [];

        const getBadgeColorValue = (color: BlockColor | string | undefined): string => {
          if (!color) return "#3b82f6";
          if (color.startsWith("#")) return color;
          
          const hexMap: Record<BlockColor, string> = {
            blue: "#3b82f6",
            orange: "#f97316",
            slate: "#64748b",
            purple: "#a855f7",
            emerald: "#10b981",
            red: "#ef4444",
            gray: "#6b7280",
            indigo: "#6366f1",
            amber: "#f59e0b",
          };
          return hexMap[color as BlockColor] || "#3b82f6";
        };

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
                      style={{ backgroundColor: getBadgeColorValue(badge.color) }}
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
      case "link":
        const linkName = config?.linkName || "링크 버튼";
        const linkUrl = config?.linkUrl || "";
        
        // 색상을 hex로 변환하는 함수
        const getLinkColorValue = (color: BlockColor | string | undefined, defaultColor: string): string => {
          if (!color) return defaultColor;
          if (typeof color === "string" && color.startsWith("#")) return color;
          
          const hexMap: Record<BlockColor, string> = {
            blue: "#3b82f6",
            orange: "#f97316",
            slate: "#64748b",
            purple: "#a855f7",
            emerald: "#10b981",
            red: "#ef4444",
            gray: "#6b7280",
            indigo: "#6366f1",
            amber: "#f59e0b",
          };
          return hexMap[color as BlockColor] || defaultColor;
        };

        const bgColor = getLinkColorValue(config?.linkButtonBgColor as BlockColor | string | undefined, "#3b82f6");
        const borderColor = getLinkColorValue(config?.linkButtonBorderColor as BlockColor | string | undefined, "#3b82f6");
        const textColor = getLinkColorValue(config?.linkButtonTextColor as BlockColor | string | undefined, "#ffffff");

        // 링크 URL을 절대 URL로 변환하는 함수
        const normalizeLinkUrl = (url: string): string => {
          if (!url) return "";
          
          if (url.startsWith("http://") || url.startsWith("https://")) {
            return url;
          }
          
          if (url.startsWith("//")) {
            return `https:${url}`;
          }
          
          if (!url.startsWith("/")) {
            return `https://${url}`;
          }
          
          return url;
        };

        const buttonContent = (
          <div
            className="w-full h-12 rounded-lg flex items-center justify-center font-medium text-sm transition-opacity hover:opacity-90"
            style={{
              backgroundColor: bgColor,
              borderColor: borderColor,
              borderWidth: "1px",
              borderStyle: "solid",
              color: textColor,
            } as React.CSSProperties}
          >
            {linkName}
          </div>
        );

        if (linkUrl) {
          const normalizedUrl = normalizeLinkUrl(linkUrl);
          return (
            <div className="p-4">
              <a
                href={normalizedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full"
                onClick={(e) => {
                  if (linkUrl.startsWith("/")) {
                    e.preventDefault();
                    window.open(linkUrl, "_blank", "noopener,noreferrer");
                  }
                }}
              >
                {buttonContent}
              </a>
            </div>
          );
        }

        return (
          <div className="p-4">
            {buttonContent}
          </div>
        );
      case "purchase-link":
        const purchaseItems = config?.purchaseItems || [];
        
        // 링크 URL을 절대 URL로 변환하는 함수
        const normalizePurchaseUrl = (url: string): string => {
          if (!url) return "";
          
          if (url.startsWith("http://") || url.startsWith("https://")) {
            return url;
          }
          
          if (url.startsWith("//")) {
            return `https:${url}`;
          }
          
          if (!url.startsWith("/")) {
            return `https://${url}`;
          }
          
          return url;
        };

        if (purchaseItems.length === 0) {
          return (
            <div className="p-4">
              <div className="w-full aspect-video bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center rounded-lg border border-slate-200">
                <span className="text-orange-600 text-xs font-medium">구매 링크 아이템을 추가하세요</span>
              </div>
            </div>
          );
        }

        return (
          <div className="p-4">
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
                  const normalizedUrl = normalizePurchaseUrl(item.linkUrl);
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
      case "icon":
        return (
          <div className="p-4">
            <div className="flex gap-3 justify-center">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center"
                >
                  <span className="text-emerald-600 text-xs">SNS</span>
                </div>
              ))}
            </div>
          </div>
        );
      case "divider":
        const lineStyle = config?.lineStyle || "solid";
        const lineColor = config?.lineColor || "#e2e8f0";
        const lineWidth = config?.lineWidth || 1;
        const spacing = config?.spacing || 16;
        
        const getBorderStyle = () => {
          if (lineStyle === "none") return "none";
          if (lineStyle === "dashed") return "dashed";
          if (lineStyle === "dotted") return "dotted";
          return "solid";
        };

        return (
          <div style={{ paddingTop: `${spacing}px`, paddingBottom: `${spacing}px` }}>
            <div className="px-4">
              {lineStyle !== "none" && (
                <div
                  style={{
                    height: `${lineWidth}px`,
                    backgroundColor: lineColor,
                    borderStyle: getBorderStyle(),
                    borderWidth: lineStyle === "dashed" || lineStyle === "dotted" ? `0 0 ${lineWidth}px 0` : "0",
                    borderColor: lineColor,
                  }}
                />
              )}
            </div>
          </div>
        );
      case "schedule":
        const scheduleItems = config?.scheduleItems || [];

        // 날짜 포맷팅 함수
        const formatDate = (isoString: string | undefined): string => {
          if (!isoString) return "";
          try {
            const date = new Date(isoString);
            const month = date.getMonth() + 1;
            const day = date.getDate();
            const hours = date.getHours();
            const minutes = date.getMinutes();
            return `${month}/${day} ${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
          } catch {
            return "";
          }
        };

        // 링크 URL을 절대 URL로 변환하는 함수
        const normalizeScheduleUrl = (url: string): string => {
          if (!url) return "";
          
          if (url.startsWith("http://") || url.startsWith("https://")) {
            return url;
          }
          
          if (url.startsWith("//")) {
            return `https:${url}`;
          }
          
          if (!url.startsWith("/")) {
            return `https://${url}`;
          }
          
          return url;
        };

        if (scheduleItems.length === 0) {
          return (
            <div className="p-4">
              <div className="text-center text-slate-400 text-sm">
                일정을 추가해주세요
              </div>
            </div>
          );
        }

        // D-DAY 계산 함수
        const calculateDDay = (targetDate: string | undefined): number | null => {
          if (!targetDate) return null;
          try {
            const target = new Date(targetDate);
            const today = new Date();
            // 시간을 00:00:00으로 설정하여 날짜만 비교
            today.setHours(0, 0, 0, 0);
            target.setHours(0, 0, 0, 0);
            
            const diffTime = target.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays;
          } catch {
            return null;
          }
        };

        // 가장 가까운 미래 일정 찾기
        const findNearestFutureItem = () => {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          let nearestItem: { date: Date; index: number } | null = null;
          
          scheduleItems.forEach((item, index) => {
            if (!item.openDateTime) return;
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
          });
          
          return nearestItem?.index ?? null;
        };

        const nearestFutureIndex = findNearestFutureItem();

        return (
          <div className="p-4">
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
                  const normalizedUrl = normalizeScheduleUrl(item.linkUrl);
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
      default:
        return (
          <div className="p-4">
            <div className="h-12 bg-slate-100 rounded-lg flex items-center justify-center">
              <span className="text-slate-500 text-xs">{blockId}</span>
            </div>
          </div>
        );
    }
  };

  return <div className="w-full">{getBlockContent()}</div>;
}
