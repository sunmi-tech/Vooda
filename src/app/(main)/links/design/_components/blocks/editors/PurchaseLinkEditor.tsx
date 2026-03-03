import { useState } from "react";
import { X } from "lucide-react";
import { BlockConfig } from "@/app/(main)/links/design/types/block";
import { uploadImage } from "@/app/(main)/links/design/libs/utils/upload";
import { formatPriceWithComma, stripPriceCommas } from "@/app/(main)/links/design/libs/utils/format";

type PurchaseLinkEditorProps = {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
};

export default function PurchaseLinkEditor({
  config,
  onChange,
}: PurchaseLinkEditorProps) {
  const items = config.purchaseItems || [];
  const maxItems = 2;
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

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

      const newItems = [...items];
      if (newItems[index]) {
        newItems[index] = { ...newItems[index], imageUrl: result.url };
      } else {
        newItems[index] = { imageUrl: result.url, title: "", price: "", discountPrice: "", linkUrl: "" };
      }
      onChange({ ...config, purchaseItems: newItems });
    } catch (error) {
      console.error("이미지 업로드 오류:", error);
      alert("이미지 업로드에 실패했습니다.");
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleItemDelete = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    onChange({ ...config, purchaseItems: newItems });
  };

  const handleItemUpdate = (index: number, field: "title" | "price" | "discountPrice" | "linkUrl", value: string) => {
    const newItems = [...items];
    if (newItems[index]) {
      newItems[index] = { ...newItems[index], [field]: value };
    }
    onChange({ ...config, purchaseItems: newItems });
  };

  const handleAddItem = () => {
    if (items.length < maxItems) {
      onChange({ ...config, purchaseItems: [...items, { imageUrl: "", title: "", price: "", discountPrice: "", linkUrl: "" }] });
    }
  };

  // 표시할 아이템 개수: 최소 1개
  const displayCount = Math.max(items.length, 1);

  return (
    <div className="space-y-4">
      {/* 구매 링크 아이템 그리드 (최대 2개) */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="block text-xs font-medium text-slate-600">
            구매 링크 (최대 {maxItems}개)
          </label>
          {items.length < maxItems && (
            <button
              type="button"
              onClick={handleAddItem}
              className="text-xs text-slate-600 hover:text-slate-900 underline"
            >
              + 아이템 추가
            </button>
          )}
        </div>
        <div className={`grid gap-3 ${displayCount === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {Array.from({ length: displayCount }).map((_, index) => {
            const item = items[index];
            return (
              <div
                key={index}
                className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                {/* 이미지 업로드 */}
                <div>
                  {item?.imageUrl ? (
                    <div className="relative w-full aspect-square max-h-[120px] rounded-lg overflow-hidden border border-slate-200 group">
                      <img
                        src={item.imageUrl}
                        alt={`구매 링크 ${index + 1}`}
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
                      <button
                        type="button"
                        onClick={() => handleItemDelete(index)}
                        className="absolute top-1 right-1 p-1 bg-slate-900/70 hover:bg-slate-900 rounded text-white transition-colors"
                        aria-label="아이템 삭제"
                        disabled={uploadingIndex === index}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <label className={`flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-white aspect-square max-h-[120px] hover:border-slate-400 transition-colors ${uploadingIndex === index ? "opacity-50 cursor-not-allowed" : ""}`}>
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
                    value={item?.title || ""}
                    onChange={(e) => handleItemUpdate(index, "title", e.target.value)}
                    placeholder="제목"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>

                {/* 가격 */}
                <div>
                  <input
                    type="text"
                    value={formatPriceWithComma(item?.price || "")}
                    onChange={(e) => handleItemUpdate(index, "price", stripPriceCommas(e.target.value))}
                    placeholder="가격 (예: 50,000원)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>

                {/* 할인가격 */}
                <div>
                  <input
                    type="text"
                    value={formatPriceWithComma(item?.discountPrice || "")}
                    onChange={(e) => handleItemUpdate(index, "discountPrice", stripPriceCommas(e.target.value))}
                    placeholder="할인가격 (예: 40,000원)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>

                {/* 링크 */}
                <div>
                  <input
                    type="url"
                    value={item?.linkUrl || ""}
                    onChange={(e) => handleItemUpdate(index, "linkUrl", e.target.value)}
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
