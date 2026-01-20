"use client";

import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { BlockType, BlockColor, BlockConfig } from "@/app/(main)/links/design/types/block";
import {
  TextEditor,
  ImageEditor,
  VideoEditor,
  RibbonBannerEditor,
  EventBannerEditor,
  LinkEditor,
  PurchaseLinkEditor,
  DividerEditor,
  ScheduleEditor,
} from "./editors";

type BlockItemProps = {
  blockId: BlockType;
  index: number;
  config?: BlockConfig;
  onConfigChange?: (config: BlockConfig) => void;
  onDelete: () => void;
};

export default function BlockItem({
  blockId,
  index,
  config,
  onConfigChange,
  onDelete,
}: BlockItemProps) {
  const [open, setOpen] = useState(false);
  
  // 띠배너 설정 상태 (기본값 또는 props에서 받은 값)
  const getRibbonBannerConfig = (): {
    color: BlockColor;
    text: string;
    icon: string;
  } => ({
    color: (config?.color as BlockColor) || "blue",
    text: config?.text || "",
    icon: config?.icon || "Megaphone",
  });

  const [ribbonBannerConfig, setRibbonBannerConfig] = useState(getRibbonBannerConfig);

  // Editor 컴포넌트 렌더링
  const renderEditor = () => {
    const editorProps = {
      config: config || {},
      onChange: (newConfig: BlockConfig) => onConfigChange?.(newConfig),
    };

    switch (blockId) {
      case "ribbon-banner":
        return (
          <RibbonBannerEditor
            config={ribbonBannerConfig}
            onChange={(newConfig) => {
              setRibbonBannerConfig({
                color: (newConfig.color as BlockColor) || "blue",
                text: newConfig.text || "",
                icon: newConfig.icon || "Megaphone",
              });
              onConfigChange?.(newConfig);
            }}
          />
        );
      case "text":
        return <TextEditor {...editorProps} />;
      case "image":
        return <ImageEditor {...editorProps} />;
      case "video":
        return <VideoEditor {...editorProps} />;
      case "divider":
        return <DividerEditor {...editorProps} />;
      case "event-banner":
        return <EventBannerEditor {...editorProps} />;
      case "link":
        return <LinkEditor {...editorProps} />;
      case "purchase-link":
        return <PurchaseLinkEditor {...editorProps} />;
      case "schedule":
        return <ScheduleEditor {...editorProps} />;
      default:
        return (
          <div className="text-sm text-slate-500">
            {getBlockTitle()} 블록 편집 영역
          </div>
        );
    }
  };

  const getBlockTitle = () => {
    switch (blockId) {
      case "text":
        return "텍스트";
      case "image":
        return "이미지";
      case "video":
        return "동영상";
      case "search":
        return "검색창";
      case "ribbon-banner":
        return "띠배너";
      case "event-banner":
        return "이벤트 배너";
      case "link":
        return "링크";
      case "purchase-link":
        return "구매 링크";
      case "icon":
        return "아이콘";
      case "divider":
        return "선·여백";
      case "schedule":
        return "스케줄";
      default:
        return "블록";
    }
  };

  return (
    <div className="w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
      {/* 상단 바 */}
      <div className="flex items-center justify-between px-5 py-4">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="group flex items-center gap-3 min-w-0 flex-1"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-100 border border-slate-200 shrink-0">
            <span className="text-xs font-semibold text-slate-600">
              {index + 1}
            </span>
          </div>
          <div className="min-w-0 text-left">
            <p className="truncate text-sm font-semibold text-slate-900">
              {getBlockTitle()}
            </p>
          </div>
          <ChevronDown
            className={`h-4 w-4 transition-all group-hover:text-primary group-active:text-primary shrink-0 ${
              open ? "rotate-180 text-primary" : "text-slate-500"
            }`}
          />
        </button>
        <button
          onClick={onDelete}
          className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors ml-2"
          aria-label="블록 삭제"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* 아래로 펼쳐지는 편집 UI */}
      <div
        className={`grid transition-[grid-template-rows] duration-200 ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-5 pt-0">
            <div className="pt-5">{renderEditor()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
