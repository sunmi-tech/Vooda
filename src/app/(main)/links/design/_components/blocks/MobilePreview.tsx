"use client";

import { BlockType, BlockConfig } from "@/app/(main)/links/design/types/block";
import { ProfileValue } from "@/app/(main)/links/design/types/profile";
import {
  TextPreview,
  ImagePreview,
  VideoPreview,
  SearchPreview,
  RibbonBannerPreview,
  EventBannerPreview,
  LinkPreview,
  PurchaseLinkPreview,
  IconPreview,
  DividerPreview,
  SchedulePreview,
  FaqPreview,
  MapPreview,
} from "./preview";
import ProfilePreview from "./preview/ProfilePreview";

type MobilePreviewProps = {
  blocks: BlockType[];
  profile?: ProfileValue;
  blockConfigs?: Record<number, BlockConfig>;
  linkId?: string;
};

export default function MobilePreview({
  blocks,
  profile,
  blockConfigs = {},
  linkId,
}: MobilePreviewProps) {
  // 블록 Preview 렌더링
  const renderBlockPreview = (blockId: BlockType, config?: BlockConfig) => {
    switch (blockId) {
      case "text":
        return <TextPreview config={config} />;
      case "image":
        return <ImagePreview config={config} />;
      case "video":
        return <VideoPreview config={config} />;
      case "search":
        return <SearchPreview />;
      case "ribbon-banner":
        return <RibbonBannerPreview config={config} />;
      case "event-banner":
        return <EventBannerPreview config={config} />;
      case "link":
        return <LinkPreview config={config} />;
      case "purchase-link":
        return <PurchaseLinkPreview config={config} />;
      case "icon":
        return <IconPreview />;
      case "divider":
        return <DividerPreview config={config} />;
      case "schedule":
        return <SchedulePreview config={config} />;
      case "faq":
        return <FaqPreview config={config} />;
      case "map":
        return <MapPreview config={config} />;
      default:
        return (
          <div className="px-4 py-2">
            <div className="h-12 bg-slate-100 rounded-lg flex items-center justify-center">
              <span className="text-slate-500 text-xs">{blockId}</span>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex items-center justify-center w-full h-full p-8">
      {/* 휴대폰 프레임 */}
      <div className="relative w-[375px] h-[760px] bg-slate-900 rounded-[3rem] p-2 shadow-2xl">
        {/* 노치 */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150px] h-[30px] bg-slate-900 rounded-b-3xl z-10" />

        {/* 화면 */}
        <div className="relative w-full h-full bg-white rounded-[2.5rem] overflow-hidden flex flex-col">
          {/* 상태바 */}
          <div className="h-12 bg-white flex items-center justify-between px-6 pt-2 shrink-0">
            <span className="text-xs font-semibold text-slate-900">9:41</span>
            <div className="flex items-center gap-1">
              <div className="w-4 h-2 border border-slate-900 rounded-sm" />
              <div className="w-1 h-1 bg-slate-900 rounded-full" />
            </div>
          </div>

          {/* 프로필 영역 */}
          {profile && (
            <div className="shrink-0">
              <ProfilePreview profile={profile} />
            </div>
          )}

          {/* 콘텐츠 영역 */}
          <div
            className="overflow-y-auto bg-white flex-1 min-h-0"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            <style jsx>{`
              div::-webkit-scrollbar {
                display: none;
              }
            `}</style>
            {blocks.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-400 text-sm">
                블록을 추가해주세요
              </div>
            ) : (
              <div className="pb-4">
                {blocks.map((blockId, index) => (
                  <div 
                    key={`${blockId}-${index}`} 
                    className="pt-2"
                  >
                    {renderBlockPreview(blockId, blockConfigs[index])}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Copyright 문구 */}
          {profile?.name && (
            <div className="shrink-0 px-4 py-3">
              <p className="text-center text-xs text-slate-400">
                © {new Date().getFullYear()} {profile.name}. All rights reserved.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
