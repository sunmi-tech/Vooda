import { BlockColor, BlockConfig } from "@/app/(main)/links/design/types/block";
import { getColorValue, BLOCK_COLORS } from "@/app/(main)/links/design/libs/utils/color";
import ColorPicker from "./ColorPicker";

type LinkEditorProps = {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
};

export default function LinkEditor({ config, onChange }: LinkEditorProps) {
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
        <ColorPicker
          color={config.linkButtonBgColor as BlockColor | string}
          defaultColor="#3b82f6"
          onChange={(color) => onChange({ ...config, linkButtonBgColor: color })}
        />
      </div>

      {/* border 색상 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          Border 색상
        </label>
        <ColorPicker
          color={config.linkButtonBorderColor as BlockColor | string}
          defaultColor="#3b82f6"
          onChange={(color) => onChange({ ...config, linkButtonBorderColor: color })}
        />
      </div>

      {/* 글자색 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          글자색
        </label>
        <ColorPicker
          color={config.linkButtonTextColor as BlockColor | string}
          defaultColor="#ffffff"
          onChange={(color) => onChange({ ...config, linkButtonTextColor: color })}
        />
      </div>
    </div>
  );
}
