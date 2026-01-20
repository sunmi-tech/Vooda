"use client";

import { useState } from "react";
import { ChevronDown, X, Check } from "lucide-react";
import { BlockType, BlockColor, BlockConfig } from "../types/block";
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
              ) : blockId === "event-banner" ? (
                <EventBannerEditor
                  config={config || {}}
                  onChange={(newConfig: BlockConfig) => {
                    onConfigChange?.(newConfig);
                  }}
                />
              ) : blockId === "text" ? (
                <TextEditor
                  config={config || {}}
                  onChange={(newConfig: BlockConfig) => {
                    onConfigChange?.(newConfig);
                  }}
                />
              ) : blockId === "image" ? (
                <ImageEditor
                  config={config || {}}
                  onChange={(newConfig: BlockConfig) => {
                    onConfigChange?.(newConfig);
                  }}
                />
              ) : blockId === "video" ? (
                <VideoEditor
                  config={config || {}}
                  onChange={(newConfig: BlockConfig) => {
                    onConfigChange?.(newConfig);
                  }}
                />
              ) : blockId === "purchase-link" ? (
                <PurchaseLinkEditor
                  config={config || {}}
                  onChange={(newConfig: BlockConfig) => {
                    onConfigChange?.(newConfig);
                  }}
                />
              ) : blockId === "link" ? (
                <LinkEditor
                  config={config || {}}
                  onChange={(newConfig: BlockConfig) => {
                    onConfigChange?.(newConfig);
                  }}
                />
              ) : blockId === "schedule" ? (
                <ScheduleEditor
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

// 이벤트 배너 편집 컴포넌트
function EventBannerEditor({
  config,
  onChange,
}: {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
}) {
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange({ ...config, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-4">
      {/* 이미지 업로드 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          이미지
        </label>
        <div className="space-y-2">
          {config.imageUrl && (
            <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-slate-200">
              <img
                src={config.imageUrl}
                alt="이벤트 배너"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <label className="flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 transition-colors hover:border-slate-400 hover:bg-slate-100">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            <span>{config.imageUrl ? "이미지 변경" : "이미지 업로드"}</span>
          </label>
        </div>
      </div>

      {/* 제목 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          제목
        </label>
        <input
          type="text"
          value={config.title || ""}
          onChange={(e) => onChange({ ...config, title: e.target.value })}
          placeholder="이벤트 제목을 입력하세요"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
        />
      </div>

      {/* 설명 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          설명
        </label>
        <textarea
          value={config.description || ""}
          onChange={(e) => onChange({ ...config, description: e.target.value })}
          placeholder="이벤트 설명을 입력하세요"
          rows={3}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 resize-none"
        />
      </div>

      {/* 뱃지 */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="block text-xs font-medium text-slate-600">
            뱃지
          </label>
          <button
            type="button"
            onClick={() => {
              const currentBadges = config.badges || [];
              onChange({
                ...config,
                badges: [...currentBadges, { text: "", color: "blue" }],
              });
            }}
            className="text-xs text-slate-600 hover:text-slate-900 underline"
          >
            + 뱃지 추가
          </button>
        </div>
        <div className="space-y-3">
          {(config.badges || []).map((badge, index) => (
            <div
              key={index}
              className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  value={badge.text}
                  onChange={(e) => {
                    const newBadges = [...(config.badges || [])];
                    newBadges[index] = { ...badge, text: e.target.value };
                    onChange({ ...config, badges: newBadges });
                  }}
                  placeholder="뱃지 텍스트"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                />
                <BadgeColorPicker
                  color={badge.color}
                  onChange={(color: BlockColor | string) => {
                    const newBadges = [...(config.badges || [])];
                    newBadges[index] = { ...badge, color };
                    onChange({ ...config, badges: newBadges });
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const newBadges = (config.badges || []).filter(
                    (_, i) => i !== index
                  );
                  onChange({ ...config, badges: newBadges });
                }}
                className="p-1 text-slate-400 hover:text-slate-900 transition-colors"
                aria-label="뱃지 삭제"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
          {(!config.badges || config.badges.length === 0) && (
            <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
              뱃지가 없습니다. &ldquo;+ 뱃지 추가&rdquo; 버튼을 클릭하여 추가하세요.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// 뱃지 색상 선택 컴포넌트
function BadgeColorPicker({
  color,
  onChange,
}: {
  color?: BlockColor | string;
  onChange: (color: BlockColor | string) => void;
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

  const getColorValue = (c: BlockColor | string | undefined): string => {
    if (!c) return "#3b82f6"; // 기본 blue
    if (c.startsWith("#")) return c;
    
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
    return hexMap[c as BlockColor] || "#3b82f6";
  };

  const currentColorValue = getColorValue(color);

  return (
    <div className="flex items-center gap-3">
      {/* 컬러 팔레트 */}
      <input
        type="color"
        value={currentColorValue}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-20 cursor-pointer rounded-lg border border-slate-200 bg-white"
      />
      {/* 프리셋 색상들 */}
      <div className="flex flex-wrap gap-2">
        {colors.map((c) => {
          const hexColor = getColorValue(c);
          const isSelected = color === c || (color?.startsWith("#") && getColorValue(color) === hexColor);
          return (
            <button
              key={c}
              type="button"
              onClick={() => onChange(c)}
              className={`relative h-8 w-8 rounded-md transition-transform hover:scale-110 ${
                isSelected ? "ring-2 ring-slate-900 ring-offset-2" : ""
              }`}
              style={{ backgroundColor: hexColor }}
              aria-label={c}
            >
              {isSelected && (
                <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// 텍스트 블록 편집 컴포넌트
function TextEditor({
  config,
  onChange,
}: {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
}) {
  return (
    <div className="space-y-4">
      {/* 제목 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          제목
        </label>
        <input
          type="text"
          value={config.heading || ""}
          onChange={(e) => onChange({ ...config, heading: e.target.value })}
          placeholder="제목을 입력하세요"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
        />
      </div>

      {/* 본문 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          본문
        </label>
        <textarea
          value={config.content || ""}
          onChange={(e) => onChange({ ...config, content: e.target.value })}
          placeholder="본문을 입력하세요"
          rows={6}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 resize-none"
        />
      </div>
    </div>
  );
}

// 이미지 블록 편집 컴포넌트
function ImageEditor({
  config,
  onChange,
}: {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
}) {
  const images = config.images || [];
  const maxImages = 2;

  const handleImageChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newImages = [...images];
        if (newImages[index]) {
          newImages[index] = { ...newImages[index], imageUrl: reader.result as string };
        } else {
          newImages[index] = { imageUrl: reader.result as string, title: "", linkUrl: "" };
        }
        onChange({ ...config, images: newImages });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageDelete = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onChange({ ...config, images: newImages });
  };

  const handleImageUpdate = (index: number, field: "title" | "linkUrl", value: string) => {
    const newImages = [...images];
    if (newImages[index]) {
      newImages[index] = { ...newImages[index], [field]: value };
    }
    onChange({ ...config, images: newImages });
  };

  const handleAddImage = () => {
    if (images.length < maxImages) {
      onChange({ ...config, images: [...images, { imageUrl: "", title: "", linkUrl: "" }] });
    }
  };

  return (
    <div className="space-y-4">
      {/* 이미지 그리드 (최대 2개) */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="block text-xs font-medium text-slate-600">
            이미지 (최대 {maxImages}개)
          </label>
          {images.length < maxImages && (
            <button
              type="button"
              onClick={handleAddImage}
              className="text-xs text-slate-600 hover:text-slate-900 underline"
            >
              + 이미지 추가
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: maxImages }).map((_, index) => {
            const image = images[index];
            return (
              <div
                key={index}
                className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                {/* 이미지 업로드 */}
                <div>
                  {image?.imageUrl ? (
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden border border-slate-200 group">
                      <img
                        src={image.imageUrl}
                        alt={`이미지 ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <label className="cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageChange(index, e)}
                            className="hidden"
                          />
                          <span className="text-xs text-white bg-slate-900/70 px-2 py-1 rounded">
                            변경
                          </span>
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleImageDelete(index)}
                        className="absolute top-1 right-1 p-1 bg-slate-900/70 hover:bg-slate-900 rounded text-white transition-colors"
                        aria-label="이미지 삭제"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-white aspect-square hover:border-slate-400 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageChange(index, e)}
                        className="hidden"
                      />
                      <span className="text-xs text-slate-600">이미지 업로드</span>
                    </label>
                  )}
                </div>

                {/* 제목 */}
                <div>
                  <input
                    type="text"
                    value={image?.title || ""}
                    onChange={(e) => handleImageUpdate(index, "title", e.target.value)}
                    placeholder="제목"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>

                {/* 링크 */}
                <div>
                  <input
                    type="url"
                    value={image?.linkUrl || ""}
                    onChange={(e) => handleImageUpdate(index, "linkUrl", e.target.value)}
                    placeholder="링크 URL"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// 동영상 블록 편집 컴포넌트
function VideoEditor({
  config,
  onChange,
}: {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
}) {
  const [urlError, setUrlError] = useState<string>("");

  const validateVideoUrl = (url: string): boolean => {
    if (!url) {
      setUrlError("");
      return true;
    }

    // 유튜브 URL 체크
    const youtubePatterns = [
      /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+/,
      /^https?:\/\/youtube\.com\/embed\/.+/,
    ];

    // 틱톡 URL 체크
    const tiktokPatterns = [
      /^https?:\/\/(www\.)?tiktok\.com\/.+/,
      /^https?:\/\/vm\.tiktok\.com\/.+/,
    ];

    const isYoutube = youtubePatterns.some((pattern) => pattern.test(url));
    const isTiktok = tiktokPatterns.some((pattern) => pattern.test(url));

    if (!isYoutube && !isTiktok) {
      setUrlError("유튜브 또는 틱톡 URL만 입력 가능합니다.");
      return false;
    }

    setUrlError("");
    return true;
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    if (validateVideoUrl(url)) {
      onChange({ ...config, videoUrl: url });
    } else {
      onChange({ ...config, videoUrl: url });
    }
  };

  return (
    <div className="space-y-4">
      {/* 동영상 URL 입력 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          동영상 URL
        </label>
        <div className="space-y-2">
          <input
            type="url"
            value={config.videoUrl || ""}
            onChange={handleUrlChange}
            placeholder="URL을 입력하세요"
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 ${
              urlError ? "border-red-300 focus:border-red-400" : "border-slate-200"
            }`}
          />
          {urlError && (
            <p className="text-xs text-red-600">{urlError}</p>
          )}
          <p className="text-xs text-slate-500">
            유튜브 또는 틱톡 URL만 입력 가능합니다.
          </p>
        </div>
      </div>

      {/* 미리보기 */}
      {config.videoUrl && !urlError && (
        <div>
          <label className="mb-2 block text-xs font-medium text-slate-600">
            미리보기
          </label>
          <div className="w-full aspect-video rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
            {config.videoUrl.includes("youtube.com") || config.videoUrl.includes("youtu.be") ? (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-sm text-slate-600">유튜브 동영상</span>
              </div>
            ) : config.videoUrl.includes("tiktok.com") || config.videoUrl.includes("vm.tiktok.com") ? (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-sm text-slate-600">틱톡 동영상</span>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

// 구매 링크 블록 편집 컴포넌트
function PurchaseLinkEditor({
  config,
  onChange,
}: {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
}) {
  const items = config.purchaseItems || [];
  const maxItems = 2;

  const handleImageChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newItems = [...items];
        if (newItems[index]) {
          newItems[index] = { ...newItems[index], imageUrl: reader.result as string };
        } else {
          newItems[index] = { imageUrl: reader.result as string, title: "", price: "", discountPrice: "", linkUrl: "" };
        }
        onChange({ ...config, purchaseItems: newItems });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleItemDelete = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    onChange({ ...config, purchaseItems: newItems });
  };

  const handleItemUpdate = (index: number, field: "title" | "price" | "discountPrice" | "linkUrl", value: string) => {
    const newItems = [...items];
    if (newItems[index]) {
      newItems[index] = { ...newItems[index], [field]: value };
    }
    onChange({ ...config, purchaseItems: newItems });
  };

  const handleAddItem = () => {
    if (items.length < maxItems) {
      onChange({ ...config, purchaseItems: [...items, { imageUrl: "", title: "", price: "", discountPrice: "", linkUrl: "" }] });
    }
  };

  return (
    <div className="space-y-4">
      {/* 구매 링크 아이템 그리드 (최대 2개) */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="block text-xs font-medium text-slate-600">
            구매 링크 (최대 {maxItems}개)
          </label>
          {items.length < maxItems && (
            <button
              type="button"
              onClick={handleAddItem}
              className="text-xs text-slate-600 hover:text-slate-900 underline"
            >
              + 아이템 추가
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: maxItems }).map((_, index) => {
            const item = items[index];
            return (
              <div
                key={index}
                className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                {/* 이미지 업로드 */}
                <div>
                  {item?.imageUrl ? (
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden border border-slate-200 group">
                      <img
                        src={item.imageUrl}
                        alt={`구매 링크 ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <label className="cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageChange(index, e)}
                            className="hidden"
                          />
                          <span className="text-xs text-white bg-slate-900/70 px-2 py-1 rounded">
                            변경
                          </span>
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleItemDelete(index)}
                        className="absolute top-1 right-1 p-1 bg-slate-900/70 hover:bg-slate-900 rounded text-white transition-colors"
                        aria-label="아이템 삭제"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-white aspect-square hover:border-slate-400 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageChange(index, e)}
                        className="hidden"
                      />
                      <span className="text-xs text-slate-600">이미지 업로드</span>
                    </label>
                  )}
                </div>

                {/* 제목 */}
                <div>
                  <input
                    type="text"
                    value={item?.title || ""}
                    onChange={(e) => handleItemUpdate(index, "title", e.target.value)}
                    placeholder="제목"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>

                {/* 가격 */}
                <div>
                  <input
                    type="text"
                    value={item?.price || ""}
                    onChange={(e) => handleItemUpdate(index, "price", e.target.value)}
                    placeholder="가격 (예: 50,000원)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>

                {/* 할인가격 */}
                <div>
                  <input
                    type="text"
                    value={item?.discountPrice || ""}
                    onChange={(e) => handleItemUpdate(index, "discountPrice", e.target.value)}
                    placeholder="할인가격 (예: 40,000원)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>

                {/* 링크 */}
                <div>
                  <input
                    type="url"
                    value={item?.linkUrl || ""}
                    onChange={(e) => handleItemUpdate(index, "linkUrl", e.target.value)}
                    placeholder="링크 URL"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// 링크 블록 편집 컴포넌트
function LinkEditor({
  config,
  onChange,
}: {
  config: BlockConfig;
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
  const getColorValue = (color: BlockColor | string | undefined, defaultColor: string): string => {
    if (!color) return defaultColor;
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
    return hexMap[color as BlockColor] || defaultColor;
  };

  const bgColorValue = getColorValue(config.linkButtonBgColor as BlockColor | string, "#3b82f6");
  const borderColorValue = getColorValue(config.linkButtonBorderColor as BlockColor | string, "#3b82f6");
  const textColorValue = getColorValue(config.linkButtonTextColor as BlockColor | string, "#ffffff");

  return (
    <div className="space-y-4">
      {/* 링크 이름 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          링크 이름
        </label>
        <input
          type="text"
          value={config.linkName || ""}
          onChange={(e) => onChange({ ...config, linkName: e.target.value })}
          placeholder="링크 버튼 텍스트를 입력하세요"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
        />
      </div>

      {/* 링크 URL */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          링크 URL
        </label>
        <input
          type="url"
          value={config.linkUrl || ""}
          onChange={(e) => onChange({ ...config, linkUrl: e.target.value })}
          placeholder="https://example.com"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
        />
      </div>

      {/* 버튼 배경색 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          버튼 배경색
        </label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={bgColorValue}
            onChange={(e) => onChange({ ...config, linkButtonBgColor: e.target.value })}
            className="h-10 w-20 cursor-pointer rounded-lg border border-slate-200 bg-white"
          />
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => {
              const hexColor = getColorValue(color, "#3b82f6");
              const isSelected = config.linkButtonBgColor === color || (config.linkButtonBgColor?.startsWith("#") && getColorValue(config.linkButtonBgColor, "#3b82f6") === hexColor);
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => onChange({ ...config, linkButtonBgColor: color })}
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

      {/* border 색상 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          Border 색상
        </label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={borderColorValue}
            onChange={(e) => onChange({ ...config, linkButtonBorderColor: e.target.value })}
            className="h-10 w-20 cursor-pointer rounded-lg border border-slate-200 bg-white"
          />
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => {
              const hexColor = getColorValue(color, "#3b82f6");
              const isSelected = config.linkButtonBorderColor === color || (config.linkButtonBorderColor?.startsWith("#") && getColorValue(config.linkButtonBorderColor, "#3b82f6") === hexColor);
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => onChange({ ...config, linkButtonBorderColor: color })}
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

      {/* 글자색 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          글자색
        </label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={textColorValue}
            onChange={(e) => onChange({ ...config, linkButtonTextColor: e.target.value })}
            className="h-10 w-20 cursor-pointer rounded-lg border border-slate-200 bg-white"
          />
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => {
              const hexColor = getColorValue(color, "#ffffff");
              const isSelected = config.linkButtonTextColor === color || (config.linkButtonTextColor?.startsWith("#") && getColorValue(config.linkButtonTextColor, "#ffffff") === hexColor);
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => onChange({ ...config, linkButtonTextColor: color })}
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
    </div>
  );
}

// 스케줄 블록 편집 컴포넌트
function ScheduleEditor({
  config,
  onChange,
}: {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
}) {
  const items = config.scheduleItems || [];
  const maxItems = 3;

  const handleItemUpdate = (
    index: number,
    field: "openDateTime" | "closeDateTime" | "name" | "linkUrl",
    value: string
  ) => {
    const newItems = [...items];
    if (newItems[index]) {
      newItems[index] = { ...newItems[index], [field]: value };
    } else {
      newItems[index] = { [field]: value };
    }
    onChange({ ...config, scheduleItems: newItems });
  };

  const handleItemDelete = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    onChange({ ...config, scheduleItems: newItems });
  };

  const handleAddItem = () => {
    if (items.length < maxItems) {
      onChange({
        ...config,
        scheduleItems: [...items, { openDateTime: "", closeDateTime: "", name: "", linkUrl: "" }],
      });
    }
  };

  // datetime-local input에서 사용할 수 있도록 변환
  const formatDateTimeForInput = (isoString: string | undefined): string => {
    if (!isoString) return "";
    try {
      const date = new Date(isoString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    } catch {
      return "";
    }
  };

  // datetime-local input 값을 ISO 8601로 변환
  const parseDateTimeFromInput = (value: string): string => {
    if (!value) return "";
    try {
      const date = new Date(value);
      return date.toISOString();
    } catch {
      return "";
    }
  };

  return (
    <div className="space-y-4">
      {/* 스케줄 아이템 (최대 3개) */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="block text-xs font-medium text-slate-600">
            스케줄 (최대 {maxItems}개)
          </label>
          {items.length < maxItems && (
            <button
              type="button"
              onClick={handleAddItem}
              className="text-xs text-slate-600 hover:text-slate-900 underline"
            >
              + 일정 추가
            </button>
          )}
        </div>
        <div className="space-y-3">
          {Array.from({ length: maxItems }).map((_, index) => {
            const item = items[index];
            return (
              <div
                key={index}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-700">일정 {index + 1}</span>
                  {item && (
                    <button
                      type="button"
                      onClick={() => handleItemDelete(index)}
                      className="p-1 text-slate-400 hover:text-slate-900 transition-colors"
                      aria-label="일정 삭제"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {/* 일정이름 */}
                <div>
                  <input
                    type="text"
                    value={item?.name || ""}
                    onChange={(e) => handleItemUpdate(index, "name", e.target.value)}
                    placeholder="일정이름"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>

                {/* 오픈일시 */}
                <div>
                  <label className="block text-xs text-slate-600 mb-1">오픈일시 (날짜 및 시간)</label>
                  <input
                    type="datetime-local"
                    value={formatDateTimeForInput(item?.openDateTime)}
                    onChange={(e) =>
                      handleItemUpdate(index, "openDateTime", parseDateTimeFromInput(e.target.value))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
                    step="60"
                  />
                </div>

                {/* 종료일시 */}
                <div>
                  <label className="block text-xs text-slate-600 mb-1">종료일시 (날짜 및 시간)</label>
                  <input
                    type="datetime-local"
                    value={formatDateTimeForInput(item?.closeDateTime)}
                    onChange={(e) =>
                      handleItemUpdate(index, "closeDateTime", parseDateTimeFromInput(e.target.value))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
                    step="60"
                  />
                </div>

                {/* 링크 */}
                <div>
                  <input
                    type="url"
                    value={item?.linkUrl || ""}
                    onChange={(e) => handleItemUpdate(index, "linkUrl", e.target.value)}
                    placeholder="링크 URL"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
