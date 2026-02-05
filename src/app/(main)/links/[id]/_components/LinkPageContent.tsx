"use client";

import { BlockType, BlockConfig } from "../../design/types/block";
import { ProfileValue } from "../../design/types/profile";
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
} from "../../design/_components/blocks/preview";
import ProfilePreview from "../../design/_components/blocks/preview/ProfilePreview";

type LinkPageContentProps = {
  blocks: BlockType[];
  blockIds: string[];
  profile?: ProfileValue;
  blockConfigs?: Record<number, BlockConfig>;
};

export default function LinkPageContent({
  blocks,
  blockIds,
  profile,
  blockConfigs = {},
}: LinkPageContentProps) {
  // 블록 Preview 렌더링
  const renderBlockPreview = (blockId: BlockType, config?: BlockConfig, blockDbId?: string) => {
    switch (blockId) {
      case "text":
        return <TextPreview config={config} />;
      case "image":
        return <ImagePreview config={config} blockId={blockDbId} />;
      case "video":
        return <VideoPreview config={config} />;
      case "search":
        return <SearchPreview />;
      case "ribbon-banner":
        return <RibbonBannerPreview config={config} />;
      case "event-banner":
        return <EventBannerPreview config={config} blockId={blockDbId} />;
      case "link":
        return <LinkPreview config={config} blockId={blockDbId} />;
      case "purchase-link":
        return <PurchaseLinkPreview config={config} blockId={blockDbId} />;
      case "icon":
        return <IconPreview />;
      case "divider":
        return <DividerPreview config={config} />;
      case "schedule":
        return <SchedulePreview config={config} blockId={blockDbId} />;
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
    <div className="w-full max-w-[575px] mx-auto bg-white min-h-screen">
      {/* 프로필 영역 */}
      {profile && <ProfilePreview profile={profile} />}

      {/* 콘텐츠 영역 */}
      <div className="bg-white">
        {blocks.length === 0 ? (
          <div className="flex items-center justify-center min-h-[400px] text-slate-400 text-sm">
            콘텐츠가 없습니다
          </div>
        ) : (
          <div className="space-y-0">
            {blocks.map((blockId, index) => (
              <div key={`${blockId}-${index}`}>
                {renderBlockPreview(blockId, blockConfigs[index], blockIds[index])}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
