"use client";

import { useState } from "react";
import { ChevronDown, X, GripVertical, Clock } from "lucide-react";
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
  SearchEditor,
  FaqEditor,
  MapEditor,
} from "./editors";
import TimeBlockModal from "./TimeBlockModal";

type BlockItemProps = {
  blockId: BlockType;
  index: number;
  config?: BlockConfig;
  onConfigChange?: (config: BlockConfig) => void;
  onDelete: () => void;
  onDragStart?: (index: number) => void;
  onDragEnd?: () => void;
  isDragging?: boolean;
  isDragOver?: boolean;
  onDragOver?: (index: number) => void;
  onDrop?: (index: number) => void;
  /** 블록별 예약 노출(시계 버튼) 사용 가능 여부 */
  canUseScheduleFeature?: boolean;
  /** 예약 기능 잠긴 상태에서 시계 버튼 클릭 시 호출 */
  onScheduleLockedClick?: () => void;
};

export default function BlockItem({
  blockId,
  index,
  config,
  onConfigChange,
  onDelete,
  onDragStart,
  onDragEnd,
  isDragging = false,
  isDragOver = false,
  onDragOver,
  onDrop,
  canUseScheduleFeature = true,
  onScheduleLockedClick,
}: BlockItemProps) {
  const [open, setOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [showTimeModal, setShowTimeModal] = useState(false);

  // 노출 상태 (기본값: true)
  const isVisible = config?.visible !== false;

  // 예약 시간에 따른 상태 계산
  const getBlockStatus = (): string => {
    const schedule = config?.schedule;
    if (!schedule) {
      // 예약 시간이 없으면 visible 상태에 따라
      return isVisible ? "노출" : "숨김";
    }

    const now = new Date();

    // publish_start_at 계산
    let publishStartAt: Date | null = null;
    if (schedule.showDate && schedule.showHour && schedule.showMin) {
      const startStr = `${schedule.showDate}T${schedule.showHour}:${schedule.showMin}:00+09:00`;
      publishStartAt = new Date(startStr);
    }

    // publish_end_at 계산
    let publishEndAt: Date | null = null;
    if (schedule.hideDate && schedule.hideHour && schedule.hideMin) {
      const endStr = `${schedule.hideDate}T${schedule.hideHour}:${schedule.hideMin}:00+09:00`;
      publishEndAt = new Date(endStr);
    }

    // 상태 판단
    if (publishStartAt && now < publishStartAt) {
      return "노출예정";
    }
    if (publishEndAt && now >= publishEndAt) {
      return "노출종료";
    }
    if (publishStartAt && now >= publishStartAt) {
      return "노출";
    }

    // 기본값
    return isVisible ? "노출" : "숨김";
  };

  const blockStatus = getBlockStatus();

  // 예약 시간에 따른 토글 버튼 상태 계산
  const getToggleState = (): boolean => {
    const schedule = config?.schedule;
    if (!schedule) {
      // 예약 시간이 없으면 visible 상태에 따라
      return isVisible;
    }

    const now = new Date();

    // publish_start_at 계산
    let publishStartAt: Date | null = null;
    if (schedule.showDate && schedule.showHour && schedule.showMin) {
      const startStr = `${schedule.showDate}T${schedule.showHour}:${schedule.showMin}:00+09:00`;
      publishStartAt = new Date(startStr);
    }

    // publish_end_at 계산
    let publishEndAt: Date | null = null;
    if (schedule.hideDate && schedule.hideHour && schedule.hideMin) {
      const endStr = `${schedule.hideDate}T${schedule.hideHour}:${schedule.hideMin}:00+09:00`;
      publishEndAt = new Date(endStr);
    }

    // 상태 판단
    if (publishStartAt && now < publishStartAt) {
      return true; // 노출예정 -> ON
    }
    if (publishEndAt && now >= publishEndAt) {
      return false; // 노출종료 -> OFF
    }
    if (publishStartAt && now >= publishStartAt) {
      return true; // 노출 중 -> ON
    }

    // 기본값
    return isVisible;
  };

  const toggleState = getToggleState();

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
      case "search":
        return <SearchEditor {...editorProps} />;
      case "faq":
        return <FaqEditor {...editorProps} />;
      case "map":
        return <MapEditor {...editorProps} />;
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
      case "faq":
        return "FAQ";
      case "map":
        return "지도";
      default:
        return "블록";
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", index.toString());
    onDragStart?.(index);
  };

  const handleDragEnd = () => {
    onDragEnd?.();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    onDragOver?.(index);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const fromIndex = parseInt(e.dataTransfer.getData("text/plain"), 10);
    if (fromIndex !== index) {
      onDrop?.(index);
    }
  };

  return (
    <div
      className={`w-full rounded-xl border transition-all ${isDragging
        ? "opacity-50 border-slate-300"
        : isDragOver
          ? "border-blue-400 bg-blue-50"
          : "border-slate-200 bg-white"
        }`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* 상단 바 */}
      <div className="flex items-center justify-between px-5 py-4 relative overflow-visible">
        {/* 드래그 핸들 */}
        <div
          className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 transition-colors mr-2 shrink-0"
          draggable
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <GripVertical className="h-5 w-5" />
        </div>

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
            className={`h-4 w-4 transition-all group-hover:text-primary group-active:text-primary shrink-0 ${open ? "rotate-180 text-primary" : "text-slate-500"
              }`}
          />
        </button>
        <div className="flex items-center gap-2 ml-2">
          {/* 토글 버튼 */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 whitespace-nowrap">
              {blockStatus}
            </span>
            <button
              onClick={() => {
                const updatedConfig = {
                  ...config,
                  visible: !toggleState,
                };
                onConfigChange?.(updatedConfig);
              }}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                toggleState ? "bg-blue-600" : "bg-slate-300"
              }`}
              aria-label={toggleState ? "노출" : "숨김"}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  toggleState ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
          <div className="relative ml-2">
            <button
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              onClick={() => {
                if (!canUseScheduleFeature) {
                  onScheduleLockedClick?.();
                  return;
                }
                setShowTimeModal(true);
              }}
              className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="블록 스케줄"
            >
              <Clock className="h-4 w-4" />
            </button>
            {showTooltip && (
              <div className="absolute right-0 bottom-full mb-2 px-3 py-2 bg-slate-900 text-white text-xs rounded-md whitespace-nowrap z-[30] shadow-lg">
                {canUseScheduleFeature
                  ? "링크 예약 시간을 등록가능합니다."
                  : "Business 또는 Pro Links 구독 회원만 사용할 수 있습니다."}
                <div className="absolute right-4 top-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-900"></div>
              </div>
            )}
          </div>
          <button
            onClick={onDelete}
            className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="블록 삭제"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 아래로 펼쳐지는 편집 UI */}
      <div
        className={`grid transition-[grid-template-rows] duration-200 overflow-hidden rounded-b-xl ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-5 pt-0">
            <div className="pt-5">{renderEditor()}</div>
          </div>
        </div>
      </div>

      {/* Time Block Modal */}
      <TimeBlockModal
        open={showTimeModal}
        onClose={() => setShowTimeModal(false)}
        onConfirm={(value) => {
          // TODO: 예약 시간 설정 저장
          console.log("예약 시간 설정:", value);
          const updatedConfig = {
            ...config,
            schedule: value,
          };
          onConfigChange?.(updatedConfig);
        }}
      />
    </div>
  );
}
