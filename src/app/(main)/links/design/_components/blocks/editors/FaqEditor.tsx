"use client";

import { Plus, X } from "lucide-react";
import { BlockConfig } from "@/app/(main)/links/design/types/block";

type FaqEditorProps = {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
};

export default function FaqEditor({ config, onChange }: FaqEditorProps) {
  const items = config.faqItems || [];

  // 항목이 없으면 자동으로 하나 추가
  const displayItems = items.length === 0 ? [{ q: "", a: "" }] : items;

  const handleItemUpdate = (
    index: number,
    field: "q" | "a",
    value: string
  ) => {
    const currentItems = items.length === 0 ? [] : items;
    const newItems = [...currentItems];
    
    // 항목이 없었던 경우 새로 추가
    if (newItems.length === 0) {
      newItems.push({ q: "", a: "" });
    }
    
    if (newItems[index]) {
      newItems[index] = { ...newItems[index], [field]: value };
    } else {
      newItems[index] = { q: "", a: "" };
      newItems[index][field] = value;
    }
    onChange({ ...config, faqItems: newItems });
  };

  const handleItemDelete = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    onChange({ ...config, faqItems: newItems });
  };

  const handleAddItem = () => {
    onChange({
      ...config,
      faqItems: [...items, { q: "", a: "" }],
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleAddItem}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          항목 추가
        </button>
      </div>

      <div className="space-y-4">
        {displayItems.map((item, index) => (
          <div
            key={index}
            className="rounded-lg bg-gray-50 p-3"
          >
            <div className="flex justify-end">
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleItemDelete(index)}
                  className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                  aria-label="항목 삭제"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* 질문 */}
            <div className="mb-3">
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                질문
              </label>
              <input
                type="text"
                value={item.q || ""}
                onChange={(e) => handleItemUpdate(index, "q", e.target.value)}
                placeholder="질문을 입력하세요"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
              />
            </div>

            {/* 답변 */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                답변
              </label>
              <textarea
                value={item.a || ""}
                onChange={(e) => handleItemUpdate(index, "a", e.target.value)}
                placeholder="답변을 입력하세요"
                rows={4}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 resize-none"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
