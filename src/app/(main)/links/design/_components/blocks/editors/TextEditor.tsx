import { BlockConfig } from "@/app/(main)/links/design/types/block";

type TextEditorProps = {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
};

export default function TextEditor({ config, onChange }: TextEditorProps) {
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
