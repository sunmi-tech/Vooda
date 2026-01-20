import { Check } from "lucide-react";
import { BlockColor } from "@/app/(main)/links/design/types/block";
import { getColorValue, BLOCK_COLORS } from "@/app/(main)/links/design/libs/utils/color";

type ColorPickerProps = {
  color?: BlockColor | string;
  defaultColor?: string;
  onChange: (color: BlockColor | string) => void;
};

export default function ColorPicker({
  color,
  defaultColor = "#3b82f6",
  onChange,
}: ColorPickerProps) {
  const currentColorValue = getColorValue(color, defaultColor);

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
        {BLOCK_COLORS.map((c) => {
          const hexColor = getColorValue(c, defaultColor);
          const isSelected =
            color === c ||
            (color?.startsWith("#") && getColorValue(color, defaultColor) === hexColor);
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
