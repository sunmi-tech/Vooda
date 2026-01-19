"use client";

import { useState } from "react";
import { ChevronDown, X, Check } from "lucide-react";
import { BlockType, BlockColor } from "./BlockSelectModal";
import {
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
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type BlockConfig = {
  color?: BlockColor | string; // BlockColor 또는 hex 색상
  text?: string;
  icon?: string;
  // 선·여백 설정
  lineStyle?: "solid" | "dashed" | "dotted" | "none"; // 선 스타일
  lineColor?: string; // 선 색상
  lineWidth?: number; // 선 두께 (px)
  spacing?: number; // 여백 크기 (px)
};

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
            <div className="pt-5">
              {blockId === "ribbon-banner" ? (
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
              ) : blockId === "divider" ? (
                <DividerEditor
                  config={config || {}}
                  onChange={(newConfig: BlockConfig) => {
                    onConfigChange?.(newConfig);
                  }}
                />
              ) : (
                <div className="text-sm text-slate-500">
                  {getBlockTitle()} 블록 편집 영역
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 띠배너 편집 컴포넌트
function RibbonBannerEditor({
  config,
  onChange,
}: {
  config: { color: BlockColor; text: string; icon: string };
  onChange: (config: BlockConfig) => void;
}) {
  const colors: BlockColor[] = [
    "blue",
    "orange",
    "slate",
    "purple",
    "emerald",
    "red",
    "gray",
    "indigo",
    "amber",
  ];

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

  const currentColorValue = getColorValue(config.color);

  const iconOptions: Array<{ name: string; icon: LucideIcon }> = [
    { name: "Megaphone", icon: Megaphone },
    { name: "Bell", icon: Bell },
    { name: "Gift", icon: Gift },
    { name: "Heart", icon: Heart },
    { name: "Star", icon: Star },
    { name: "Tag", icon: Tag },
    { name: "TrendingUp", icon: TrendingUp },
    { name: "Zap", icon: Zap },
    { name: "AlertCircle", icon: AlertCircle },
    { name: "Info", icon: Info },
  ];

  return (
    <div className="space-y-4">
      {/* 색상 선택 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          색상
        </label>
        <div className="flex items-center gap-3">
          {/* 컬러 팔레트 */}
          <input
            type="color"
            value={currentColorValue}
            onChange={(e) => onChange({ ...config, color: e.target.value })}
            className="h-10 w-20 cursor-pointer rounded-lg border border-slate-200 bg-white"
          />
          {/* 프리셋 색상들 */}
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => {
              const hexColor = getColorValue(color);
              const isSelected = config.color === color || (config.color?.startsWith("#") && getColorValue(config.color) === hexColor);
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => onChange({ ...config, color })}
                  className={`relative h-8 w-8 rounded-md transition-transform hover:scale-110 ${
                    isSelected ? "ring-2 ring-slate-900 ring-offset-2" : ""
                  }`}
                  style={{ backgroundColor: hexColor }}
                  aria-label={color}
                >
                  {isSelected && (
                    <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 문구 입력 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          문구
        </label>
        <input
          type="text"
          value={config.text}
          onChange={(e) => onChange({ ...config, text: e.target.value })}
          placeholder="띠배너 문구를 입력하세요"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
        />
      </div>

      {/* 아이콘 선택 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          아이콘
        </label>
        <div className="grid grid-cols-5 gap-2">
          {iconOptions.map((option) => {
            const IconComponent = option.icon;
            return (
              <button
                key={option.name}
                type="button"
                onClick={() => onChange({ ...config, icon: option.name })}
                className={`flex h-10 w-10 items-center justify-center rounded-lg border-2 transition-colors ${
                  config.icon === option.name
                    ? "border-slate-900 bg-slate-50"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
                aria-label={option.name}
              >
                <IconComponent
                  className={`h-5 w-5 ${
                    config.icon === option.name
                      ? "text-slate-900"
                      : "text-slate-600"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// 선·여백 편집 컴포넌트
function DividerEditor({
  config,
  onChange,
}: {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
}) {
  const lineStyles = [
    { value: "solid", label: "실선" },
    { value: "dashed", label: "점선" },
    { value: "dotted", label: "둥근 점선" },
    { value: "none", label: "선 없음" },
  ] as const;

  const getColorValue = (color: string | undefined): string => {
    if (!color) return "#e2e8f0"; // 기본 slate-200
    if (color.startsWith("#")) return color;
    return "#e2e8f0";
  };

  const currentLineColor = getColorValue(config.lineColor);

  return (
    <div className="space-y-4">
      {/* 선 스타일 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          선 스타일
        </label>
        <div className="grid grid-cols-4 gap-2">
          {lineStyles.map((style) => (
            <button
              key={style.value}
              type="button"
              onClick={() => onChange({ ...config, lineStyle: style.value })}
              className={`rounded-lg border-2 px-3 py-2 text-xs font-medium transition-colors ${
                config.lineStyle === style.value
                  ? "border-slate-900 bg-slate-50 text-slate-900"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              {style.label}
            </button>
          ))}
        </div>
      </div>

      {/* 선 색상 */}
      {config.lineStyle !== "none" && (
        <div>
          <label className="mb-2 block text-xs font-medium text-slate-600">
            선 색상
          </label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={currentLineColor}
              onChange={(e) =>
                onChange({ ...config, lineColor: e.target.value })
              }
              className="h-10 w-20 cursor-pointer rounded-lg border border-slate-200 bg-white"
            />
          </div>
        </div>
      )}

      {/* 선 두께 */}
      {config.lineStyle !== "none" && (
        <div>
          <label className="mb-2 block text-xs font-medium text-slate-600">
            선 두께: {config.lineWidth || 1}px
          </label>
          <input
            type="range"
            min="1"
            max="10"
            value={config.lineWidth || 1}
            onChange={(e) =>
              onChange({ ...config, lineWidth: Number(e.target.value) })
            }
            className="w-full"
          />
        </div>
      )}

      {/* 여백 크기 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          여백 크기: {config.spacing || 16}px
        </label>
        <input
          type="range"
          min="0"
          max="80"
          step="4"
          value={config.spacing || 16}
          onChange={(e) =>
            onChange({ ...config, spacing: Number(e.target.value) })
          }
          className="w-full"
        />
      </div>
    </div>
  );
}
