import { BlockConfig } from "../../../../types/block";

type DividerEditorProps = {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
};

export default function DividerEditor({ config, onChange }: DividerEditorProps) {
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
