import { X } from "lucide-react";
import { BlockConfig } from "@/app/(main)/links/design/types/block";

type ImageEditorProps = {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
};

export default function ImageEditor({ config, onChange }: ImageEditorProps) {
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
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>

                {/* 링크 */}
                <div>
                  <input
                    type="url"
                    value={image?.linkUrl || ""}
                    onChange={(e) => handleImageUpdate(index, "linkUrl", e.target.value)}
                    placeholder="링크 URL"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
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
