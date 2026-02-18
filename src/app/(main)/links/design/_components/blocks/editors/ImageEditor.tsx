import { useState } from "react";
import { X } from "lucide-react";
import { BlockConfig } from "@/app/(main)/links/design/types/block";
import { uploadImage } from "@/app/(main)/links/design/libs/utils/upload";

type ImageEditorProps = {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
};

export default function ImageEditor({ config, onChange }: ImageEditorProps) {
  const images = config.images || [];
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const imageType = config.imageType || "default";
  const imageGridCols = config.imageGridCols || 2;

  const handleImageChange = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingIndex(index);

    try {
      const result = await uploadImage(file);

      if ("error" in result) {
        alert(result.error);
        return;
      }

      const newImages = [...images];
      if (newImages[index]) {
        newImages[index] = { ...newImages[index], imageUrl: result.url };
      } else {
        newImages[index] = { imageUrl: result.url, title: "", linkUrl: "" };
      }
      onChange({ ...config, images: newImages });
    } catch (error) {
      console.error("이미지 업로드 오류:", error);
      alert("이미지 업로드에 실패했습니다.");
    } finally {
      setUploadingIndex(null);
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
    onChange({ ...config, images: [...images, { imageUrl: "", title: "", linkUrl: "" }] });
  };

  return (
    <div className="space-y-4">
      {/* 이미지 유형 선택 탭 */}
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-2">
          이미지 유형
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onChange({ ...config, imageType: "default" })}
            className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              imageType === "default"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            기본형
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...config, imageType: "slide" })}
            className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              imageType === "slide"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            슬라이드형
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...config, imageType: "more" })}
            className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              imageType === "more"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            더보기형
          </button>
        </div>
      </div>

      {/* 그리드 설정 */}
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-2">
          그리드 열 수
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onChange({ ...config, imageGridCols: 1 })}
            className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              imageGridCols === 1
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            1열
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...config, imageGridCols: 2 })}
            className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              imageGridCols === 2
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            2열
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...config, imageGridCols: 3 })}
            className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              imageGridCols === 3
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            3열
          </button>
        </div>
      </div>

      {/* 이미지 그리드 */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="block text-xs font-medium text-slate-600">
            이미지 ({images.length}개)
          </label>
          <button
            type="button"
            onClick={handleAddImage}
            className="text-xs text-slate-600 hover:text-slate-900 underline"
          >
            + 이미지 추가
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 max-h-[600px] overflow-y-auto">
          {images.length === 0 ? (
            // 이미지가 없을 때 빈 슬롯 1개 표시
            <div className="relative space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <label className="flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-white aspect-square hover:border-slate-400 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageChange(0, e)}
                  className="hidden"
                  disabled={uploadingIndex === 0}
                />
                <span className="text-xs text-slate-600">
                  {uploadingIndex === 0 ? "업로드 중..." : "이미지 업로드"}
                </span>
              </label>
              <div>
                <input
                  type="text"
                  value=""
                  onChange={(e) => handleImageUpdate(0, "title", e.target.value)}
                  placeholder="제목"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                />
              </div>
              <div>
                <input
                  type="url"
                  value=""
                  onChange={(e) => handleImageUpdate(0, "linkUrl", e.target.value)}
                  placeholder="링크 URL"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                />
              </div>
            </div>
          ) : (
            images.map((image, index) => {
            return (
              <div
                key={index}
                className="relative space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                {/* 슬롯 제거 버튼 - 1개 이상일 때만 표시 */}
                {images.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleImageDelete(index)}
                    className="absolute top-2 right-2 p-1 bg-red-500 hover:bg-red-600 rounded text-white transition-colors z-30"
                    aria-label="슬롯 제거"
                    disabled={uploadingIndex === index}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
                {/* 이미지 업로드 */}
                <div>
                  {image?.imageUrl ? (
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden border border-slate-200 group">
                      <img
                        src={image.imageUrl}
                        alt={`이미지 ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {uploadingIndex === index && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                          <span className="text-xs text-white">업로드 중...</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <label className="cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageChange(index, e)}
                            className="hidden"
                            disabled={uploadingIndex === index}
                          />
                          <span className="text-xs text-white bg-slate-900/70 px-2 py-1 rounded">
                            변경
                          </span>
                        </label>
                      </div>
                    </div>
                  ) : (
                    <label className={`flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-white aspect-square hover:border-slate-400 transition-colors ${uploadingIndex === index ? "opacity-50 cursor-not-allowed" : ""}`}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageChange(index, e)}
                        className="hidden"
                        disabled={uploadingIndex === index}
                      />
                      <span className="text-xs text-slate-600">
                        {uploadingIndex === index ? "업로드 중..." : "이미지 업로드"}
                      </span>
                    </label>
                  )}
                </div>

                {/* 제목 */}
                <div>
                  <input
                    type="text"
                    value={image.title || ""}
                    onChange={(e) => handleImageUpdate(index, "title", e.target.value)}
                    placeholder="제목"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>

                {/* 링크 */}
                <div>
                  <input
                    type="url"
                    value={image.linkUrl || ""}
                    onChange={(e) => handleImageUpdate(index, "linkUrl", e.target.value)}
                    placeholder="링크 URL"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>
              </div>
            );
            })
          )}
        </div>
      </div>
    </div>
  );
}
