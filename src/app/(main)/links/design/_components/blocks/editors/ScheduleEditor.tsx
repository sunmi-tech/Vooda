import { X } from "lucide-react";
import { BlockConfig } from "@/app/(main)/links/design/types/block";
import { formatDateTimeForInput, parseDateTimeFromInput } from "@/app/(main)/links/design/libs/utils/date";

type ScheduleEditorProps = {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
};

export default function ScheduleEditor({ config, onChange }: ScheduleEditorProps) {
  const items = config.scheduleItems || [];
  const maxItems = 3;

  const handleItemUpdate = (
    index: number,
    field: "openDateTime" | "closeDateTime" | "name" | "linkUrl",
    value: string
  ) => {
    const newItems = [...items];
    if (newItems[index]) {
      newItems[index] = { ...newItems[index], [field]: value };
    } else {
      newItems[index] = { [field]: value };
    }
    onChange({ ...config, scheduleItems: newItems });
  };

  const handleItemDelete = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    onChange({ ...config, scheduleItems: newItems });
  };

  const handleAddItem = () => {
    if (items.length < maxItems) {
      onChange({
        ...config,
        scheduleItems: [...items, { openDateTime: "", closeDateTime: "", name: "", linkUrl: "" }],
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* 스케줄 아이템 (최대 3개) */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="block text-xs font-medium text-slate-600">
            스케줄 (최대 {maxItems}개)
          </label>
          {items.length < maxItems && (
            <button
              type="button"
              onClick={handleAddItem}
              className="text-xs text-slate-600 hover:text-slate-900 underline"
            >
              + 일정 추가
            </button>
          )}
        </div>
        <div className="space-y-3">
          {Array.from({ length: maxItems }).map((_, index) => {
            const item = items[index];
            return (
              <div
                key={index}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-700">일정 {index + 1}</span>
                  {item && (
                    <button
                      type="button"
                      onClick={() => handleItemDelete(index)}
                      className="p-1 text-slate-400 hover:text-slate-900 transition-colors"
                      aria-label="일정 삭제"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {/* 일정이름 */}
                <div>
                  <input
                    type="text"
                    value={item?.name || ""}
                    onChange={(e) => handleItemUpdate(index, "name", e.target.value)}
                    placeholder="일정이름"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
                  />
                </div>

                {/* 오픈일시 */}
                <div>
                  <label className="block text-xs text-slate-600 mb-1">오픈일시 (날짜 및 시간)</label>
                  <input
                    type="datetime-local"
                    value={formatDateTimeForInput(item?.openDateTime)}
                    onChange={(e) =>
                      handleItemUpdate(index, "openDateTime", parseDateTimeFromInput(e.target.value))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
                    step="60"
                  />
                </div>

                {/* 종료일시 */}
                <div>
                  <label className="block text-xs text-slate-600 mb-1">종료일시 (날짜 및 시간)</label>
                  <input
                    type="datetime-local"
                    value={formatDateTimeForInput(item?.closeDateTime)}
                    onChange={(e) =>
                      handleItemUpdate(index, "closeDateTime", parseDateTimeFromInput(e.target.value))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
                    step="60"
                  />
                </div>

                {/* 링크 */}
                <div>
                  <input
                    type="url"
                    value={item?.linkUrl || ""}
                    onChange={(e) => handleItemUpdate(index, "linkUrl", e.target.value)}
                    placeholder="링크 URL"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400"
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
