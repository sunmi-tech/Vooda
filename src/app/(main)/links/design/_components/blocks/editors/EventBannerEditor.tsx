import { useState } from "react";
import { X } from "lucide-react";
import { BlockColor, BlockConfig } from "@/app/(main)/links/design/types/block";
import { uploadImage } from "@/app/(main)/links/design/libs/utils/upload";
import BadgeColorPicker from "./BadgeColorPicker";

type EventBannerEditorProps = {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
};

export default function EventBannerEditor({
  config,
  onChange,
}: EventBannerEditorProps) {
  const [isUploading, setIsUploading] = useState(false);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      const result = await uploadImage(file);
      
      if ("error" in result) {
        alert(result.error);
        return;
      }

      onChange({ ...config, imageUrl: result.url });
    } catch (error) {
      console.error("이미지 업로드 오류:", error);
      alert("이미지 업로드에 실패했습니다.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleImageDelete = () => {
    onChange({ ...config, imageUrl: undefined });
  };

  return (
    <div className="space-y-4">
      {/* 이미지 업로드 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          이미지
        </label>
        <div className="max-w-[300px]">
          {config.imageUrl ? (
            <div className="relative w-full aspect-video max-h-[200px] rounded-lg overflow-hidden border border-slate-200 group">
              <img
                src={config.imageUrl}
                alt="이벤트 배너"
                className="w-full h-full object-cover"
              />
              {isUploading && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                  <span className="text-xs text-white">업로드 중...</span>
                </div>
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <label className="cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    disabled={isUploading}
                  />
                  <span className="text-xs text-white bg-slate-900/70 px-2 py-1 rounded">
                    변경
                  </span>
                </label>
              </div>
              <button
                type="button"
                onClick={handleImageDelete}
                className="absolute top-1 right-1 p-1 bg-slate-900/70 hover:bg-slate-900 rounded text-white transition-colors"
                aria-label="이미지 삭제"
                disabled={isUploading}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <label className={`flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-white aspect-video max-h-[200px] hover:border-slate-400 transition-colors ${isUploading ? "opacity-50 cursor-not-allowed" : ""}`}>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                disabled={isUploading}
              />
              <span className="text-xs text-slate-600">
                {isUploading ? "업로드 중..." : "이미지 업로드"}
              </span>
            </label>
          )}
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

      {/* 링크 URL */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          링크 URL
        </label>
        <input
          type="text"
          value={config.linkUrl || ""}
          onChange={(e) => onChange({ ...config, linkUrl: e.target.value })}
          placeholder="https://example.com 또는 example.com"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
        />
        <p className="mt-1 text-xs text-slate-500">
          배너 클릭 시 이동할 링크를 입력하세요
        </p>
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
