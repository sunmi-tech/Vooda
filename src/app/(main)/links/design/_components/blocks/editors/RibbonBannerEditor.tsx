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
import ColorPicker from "./ColorPicker";

type RibbonBannerEditorProps = {
  config: { color: BlockColor; text: string; icon: string };
  onChange: (config: BlockConfig) => void;
};

export default function RibbonBannerEditor({
  config,
  onChange,
}: RibbonBannerEditorProps) {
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
        <ColorPicker
          color={config.color}
          onChange={(color) => onChange({ ...config, color })}
        />
      </div>

      {/* 문구 입력 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          문구
        </label>
        <textarea
          value={config.text}
          onChange={(e) => onChange({ ...config, text: e.target.value })}
          placeholder="띠배너 문구를 입력하세요"
          rows={3}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 resize-none"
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
