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
import { BlockColor, BlockConfig } from "@/app/(main)/links/design/types/block";
import { getColorValue } from "@/app/(main)/links/design/libs/utils/color";

type RibbonBannerPreviewProps = {
  config?: BlockConfig;
};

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

export default function RibbonBannerPreview({ config }: RibbonBannerPreviewProps) {
  const bannerColor = getColorValue(config?.color);
  const bannerText = config?.text || "띠배너";
  const bannerIconName = config?.icon || "Megaphone";
  const BannerIcon = iconMap[bannerIconName] || Megaphone;

  return (
    <div
      className="w-full h-auto flex items-center justify-start gap-2 px-4 py-2.5"
      style={{ backgroundColor: bannerColor }}
    >
      <BannerIcon className="h-4 w-4 text-white shrink-0" />
      <span className="text-white text-xs font-medium whitespace-pre-wrap break-words">{bannerText}</span>
    </div>
  );
}
