"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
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
  FaqPreview,
  MapPreview,
} from "../../design/_components/blocks/preview";
import ProfilePreview from "../../design/_components/blocks/preview/ProfilePreview";

type LinkPageContentProps = {
  blocks: BlockType[];
  blockIds: string[];
  profile?: ProfileValue;
  blockConfigs?: Record<number, BlockConfig>;
  handle?: string;
};

export default function LinkPageContent({
  blocks,
  blockIds,
  profile,
  blockConfigs = {},
  handle,
}: LinkPageContentProps) {
  const router = useRouter();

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
    <div className="w-full max-w-[575px] mx-auto bg-white min-h-screen">
      {/* 프로필 영역 */}
      {profile && (
        <div className={profile.profileType === "image" ? "" : "pt-8"}>
          <ProfilePreview profile={profile} />
        </div>
      )}

      {/* 콘텐츠 영역 */}
      <div className="bg-white">
        {blocks.length === 0 ? (
          <div className="flex items-center justify-center text-slate-400 text-sm">
            콘텐츠가 없습니다
          </div>
        ) : (
          <div>
            {blocks.map((blockId, index) => (
              <div 
                key={`${blockId}-${index}`}
                className={index > 0 ? "pt-2" : "pt-2"}
              >
                {renderBlockPreview(blockId, blockConfigs[index], blockIds[index])}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 하단 CTA 버튼 */}
      <div className="px-4 py-10">
        <button
          onClick={() => router.push("/links/design")}
          className="mx-auto flex items-center justify-center gap-2 px-4 py-3 bg-white text-gray-900 rounded-full text-xs font-semibold border border-slate-200"
        >
          <Image src="/logo.png" alt="logo" width={32} height={32} />
          <span>내 프로필 페이지 만들러 가기</span>
          <ArrowRight className="h-3.5 w-3.5 arrow-move" />
        </button>
      </div>

      {/* Copyright 문구 */}
      {profile?.name && (
        <div className="px-4 py-3">
          <p className="text-center text-xs text-slate-400">
            © {new Date().getFullYear()} {profile.name}. All rights reserved.
          </p>
        </div>
      )}
    </div>
  );
}
