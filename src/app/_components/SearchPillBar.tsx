"use client";

import * as React from "react";
import { Search, SlidersHorizontal, X, Info } from "lucide-react";
import Divider from "./ui/Divider";
import { FilterField } from "./ui/FilterField";
import { FilterMenuItem } from "./ui/FilterMenuItem";
// 필터 옵션 타입
export type FilterOption<T> = {
  value: T;
  label: string;
};

// 필터 값에 해당하는 라벨을 찾는 범용 함수
function getFilterLabel<T>(value: T, options: FilterOption<T>[]): string {
  const option = options.find((opt) => opt.value === value);
  return option?.label || "선택";
}

export type SearchPillBarProps<Filters extends Record<string, unknown>> = {
  defaultFilters: Filters;
  filterOptions: {
    [K in keyof Filters]: FilterOption<Filters[K]>[];
  };
  filterFields: Array<{
    key: keyof Filters;
    title: string;
  }>;
  /** 페이지 진입 시 검색창에 표시할 기본 검색어 (예: 채널 페이지의 "music") */
  defaultSearchTerm?: string;
  onSearch?: (payload: { q: string; apiKey: string; filters: Filters }) => void;
};

function SearchPillBar<Filters extends Record<string, unknown>>({
  defaultFilters,
  filterOptions,
  filterFields,
  defaultSearchTerm = "",
  onSearch,
}: SearchPillBarProps<Filters>) {
  const [q, setQ] = React.useState(defaultSearchTerm);
  const [apiKey, setApiKey] = React.useState("");

  const [filters, setFilters] = React.useState<Filters>(defaultFilters);
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  const [openField, setOpenField] = React.useState<keyof Filters | null>(null);

  const wrapRef = React.useRef<HTMLDivElement | null>(null);

  // ✅ 각 필드 wrapper의 DOM을 잡아서 width만큼 드롭다운 띄우기
  const fieldRefs = React.useRef<
    Partial<Record<keyof Filters, HTMLDivElement | null>>
  >({});

  const [menuRect, setMenuRect] = React.useState<{
    left: number;
    width: number;
  } | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.({ q, apiKey, filters });
  };

  const closeAll = () => {
    setFiltersOpen(false);
    setOpenField(null);
    setMenuRect(null);
  };

  // 바깥 클릭 닫기
  React.useEffect(() => {
    const onDown = (ev: MouseEvent) => {
      if (!filtersOpen) return;
      const el = wrapRef.current;
      if (!el) return;
      if (!el.contains(ev.target as Node)) closeAll();
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [filtersOpen]);

  // ✅ openField가 바뀌면, 그 필드 폭/좌표로 드롭다운 위치 계산
  React.useLayoutEffect(() => {
    if (!filtersOpen || !openField) {
      setMenuRect(null);
      return;
    }
    const host = wrapRef.current;
    const el = fieldRefs.current[openField];
    if (!host || !el) return;

    const hostRect = host.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();

    setMenuRect({
      left: elRect.left - hostRect.left,
      width: elRect.width,
    });
  }, [filtersOpen, openField]);

  const renderDropdown = () => {
    if (!openField || !menuRect) return null;

    const box = [
      "absolute top-[calc(100%+10px)] z-30",
      "rounded-2xl border border-border bg-background p-2 shadow-lg",
    ].join(" ");

    const style: React.CSSProperties = {
      left: menuRect.left,
      width: menuRect.width,
    };

    const fieldMeta = filterFields?.find((f) => f.key === openField);
    const options = filterOptions?.[openField];
    const currentValue = filters[openField];

    if (!options || !Array.isArray(options)) return null;

    return (
      <div
        className={box}
        style={style}
        role="listbox"
        aria-label={fieldMeta?.title}
      >
        {options.map((option) => (
          <FilterMenuItem
            key={String(option.value ?? "null")}
            active={currentValue === option.value}
            onClick={() => {
              setFilters((p) => ({ ...p, [openField]: option.value }));
              setOpenField(null);
            }}
          >
            {option.label}
          </FilterMenuItem>
        ))}
      </div>
    );
  };

  return (
    <div className="z-20 pb-6">
      <div className="mx-auto w-full max-w-6xl px-3 pt-8">
        <div ref={wrapRef} className="w-full">
          <form
            onSubmit={submit}
            className="w-full"
            aria-label="YouTube 검색 바"
          >
            <div className="relative">
              {/* 기본 검색 pill */}
              <div className="relative flex w-full items-stretch rounded-full border border-border bg-background hover:shadow-sm">
                <div className="flex min-w-0 flex-1 items-stretch">
                  <div className="flex w-[280px] max-w-[40vw] flex-col justify-center px-6 py-3">
                    <div className="flex items-center gap-1.5">
                      <label className="text-xs font-semibold text-foreground/70">
                        API Key
                      </label>
                      <div className="group relative">
                        <Info className="h-3.5 w-3.5 text-foreground/50 cursor-help" />
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                          <div className="bg-slate-900 text-white text-xs rounded-lg px-3 py-2 w-[240px] shadow-lg">
                            <div className="mb-1 font-semibold">보안 안내</div>
                            <div className="text-slate-300 leading-relaxed">
                              입력한 YouTube API 키는 요청 처리에만 사용되며
                              서버에 저장되지 않습니다. 공용 PC에서는 사용을
                              권장하지 않습니다.
                            </div>
                            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1">
                              <div className="border-4 border-transparent border-t-slate-900"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="YouTube API Key 입력"
                      className="mt-0.5 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                    />
                  </div>

                  <Divider />

                  <div className="flex min-w-0 flex-1 flex-col justify-center px-6 py-3">
                    <label className="text-xs font-semibold text-foreground/70">
                      검색어
                    </label>
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="예: 고양이"
                      className="mt-0.5 w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pr-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFiltersOpen((v) => !v);
                      setOpenField(null);
                    }}
                    className="grid h-12 w-12 place-items-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:bg-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/40"
                    aria-label="필터"
                    title="필터"
                  >
                    <SlidersHorizontal className="h-5 w-5" />
                  </button>

                  <button
                    type="submit"
                    className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary/40"
                    aria-label="검색"
                    title="검색"
                  >
                    <Search className="h-5 w-5 text-white" />
                  </button>
                </div>
              </div>

              {/* 필터 오버레이 */}
              <div
                className={[
                  "absolute inset-0 z-20",
                  "rounded-full border border-border bg-background shadow-sm",
                  "transition-all duration-200 ease-out",
                  filtersOpen
                    ? "opacity-100 pointer-events-auto"
                    : "opacity-0 pointer-events-none",
                ].join(" ")}
              >
                <div className="relative flex h-full items-stretch">
                  {filterFields && filterFields.length > 0
                    ? filterFields.map((field, index) => {
                      const fieldOptions = filterOptions?.[field.key];
                      return (
                        <React.Fragment key={String(field.key)}>
                          <div
                            ref={(n) => {
                              fieldRefs.current[field.key] = n;
                            }}
                            className="flex min-w-0 flex-1"
                          >
                            <FilterField
                              title={field.title}
                              value={getFilterLabel(
                                filters[field.key],
                                fieldOptions || []
                              )}
                              active={openField === field.key}
                              onClick={() =>
                                setOpenField((k) =>
                                  k === field.key ? null : field.key
                                )
                              }
                            />
                          </div>
                          {index < filterFields.length - 1 && <Divider />}
                        </React.Fragment>
                      );
                    })
                    : null}

                  <div className="flex items-center pr-2">
                    <button
                      type="button"
                      onClick={closeAll}
                      className="grid h-12 w-12 place-items-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:bg-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/40"
                      aria-label="필터 닫기"
                      title="닫기"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {renderDropdown()}
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default SearchPillBar;
