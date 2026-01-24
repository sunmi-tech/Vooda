import { X } from "lucide-react";
import { BlockConfig } from "@/app/(main)/links/design/types/block";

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

  const handleImageChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newItems = [...items];
        if (newItems[index]) {
          newItems[index] = { ...newItems[index], imageUrl: reader.result as string };
        } else {
          newItems[index] = { imageUrl: reader.result as string, title: "", price: "", discountPrice: "", linkUrl: "" };
        }
        onChange({ ...config, purchaseItems: newItems });
      };
      reader.readAsDataURL(file);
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
                        onClick={() => handleItemDelete(index)}
                        className="absolute top-1 right-1 p-1 bg-slate-900/70 hover:bg-slate-900 rounded text-white transition-colors"
                        aria-label="아이템 삭제"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-white aspect-square max-h-[120px] hover:border-slate-400 transition-colors">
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
                    value={item?.price || ""}
                    onChange={(e) => handleItemUpdate(index, "price", e.target.value)}
                    placeholder="가격 (예: 50,000원)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>

                {/* 할인가격 */}
                <div>
                  <input
                    type="text"
                    value={item?.discountPrice || ""}
                    onChange={(e) => handleItemUpdate(index, "discountPrice", e.target.value)}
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
