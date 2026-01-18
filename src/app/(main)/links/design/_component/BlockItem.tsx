"use client";

import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { BlockType } from "./BlockSelectModal";

type BlockItemProps = {
  blockId: BlockType;
  index: number;
  onDelete: () => void;
};

export default function BlockItem({
  blockId,
  index,
  onDelete,
}: BlockItemProps) {
  const [open, setOpen] = useState(false);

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
            <div className="border-t border-slate-200 pt-5">
              <div className="text-sm text-slate-500">
                {getBlockTitle()} 블록 편집 영역
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
