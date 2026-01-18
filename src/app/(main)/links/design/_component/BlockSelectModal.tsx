"use client";

import {
  X,
  Link,
  ShoppingBag,
  FileText,
  Image as ImageIcon,
  Share2,
  Video,
  Minus,
  Search,
  Calendar,
  RectangleHorizontal,
  Megaphone,
  LucideIcon,
} from "lucide-react";
import { BLOCK_CATEGORIES } from "@/libs/constants/blockCategroy";

// 타입 정의
export type BlockColor =
  | "blue"
  | "orange"
  | "slate"
  | "purple"
  | "emerald"
  | "red"
  | "gray"
  | "indigo"
  | "amber";

export type BlockType = string;

export interface BlockItem {
  id: BlockType;
  title: string;
  desc: string;
  icon: LucideIcon;
  color: BlockColor;
}

export interface BlockCategory {
  id: string;
  label: string;
  blocks: BlockItem[];
}

type Props = {
  open: boolean;
  onClose: () => void;
  categories?: BlockCategory[];
  onSelectBlock?: (blockId: BlockType) => void;
};

export default function BlockSelectModal({
  open,
  onClose,
  categories = BLOCK_CATEGORIES,
  onSelectBlock,
}: Props) {
  if (!open) return null;

  const handleBlockSelect = (blockId: BlockType) => {
    onSelectBlock?.(blockId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* modal */}
      <div className="relative z-10 w-full max-w-md rounded-xl bg-white shadow-xl">
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">블록 선택</h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* body */}
        <div className="px-4 py-3 space-y-4 max-h-[600px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {categories.map((category) => (
            <BlockCategorySection
              key={category.id}
              category={category}
              onSelectBlock={handleBlockSelect}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* 블록 카테고리 섹션 */
function BlockCategorySection({
  category,
  onSelectBlock,
}: {
  category: BlockCategory;
  onSelectBlock: (blockId: BlockType) => void;
}) {
  return (
    <div>
      <p className="mb-2 px-1 text-xs font-medium text-slate-500">
        {category.label}
      </p>
      <div className="grid gap-2">
        {category.blocks.map((block) => (
          <BlockItem
            key={block.id}
            block={block}
            onSelect={() => onSelectBlock(block.id)}
          />
        ))}
      </div>
    </div>
  );
}

/* 블록 아이템 */
function BlockItem({
  block,
  onSelect,
}: {
  block: BlockItem;
  onSelect: () => void;
}) {
  const colorMap: Record<BlockColor, string> = {
    blue: "bg-blue-50 text-blue-600",
    orange: "bg-orange-50 text-orange-600",
    slate: "bg-slate-50 text-slate-600",
    purple: "bg-purple-50 text-purple-600",
    emerald: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
    gray: "bg-gray-50 text-gray-600",
    indigo: "bg-indigo-50 text-indigo-600",
    amber: "bg-amber-50 text-amber-600",
  };

  const IconComponent = block.icon;

  return (
    <button
      onClick={onSelect}
      className="
        flex w-full items-start gap-3 rounded-lg border border-slate-200
        px-4 py-3 text-left transition-colors
        hover:border-slate-300 hover:bg-slate-50
      "
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          colorMap[block.color]
        }`}
      >
        <IconComponent className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900">{block.title}</p>
        <p className="mt-0.5 text-xs text-slate-500">{block.desc}</p>
      </div>
    </button>
  );
}
