"use client";

import * as React from "react";
import { useMemo, useState } from "react";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { InfoTooltip } from "./ui/InfoTooltip";

export type SortDir = "asc" | "desc";

export type TableColumn<TRow extends Record<string, unknown>> = {
  key: keyof TRow | string;
  label: string;
  /** 헤더 라벨 옆 ? 아이콘 호버 시 표시할 툴팁 문구 */
  labelTooltip?: string;
  sortable?: boolean;
  className?: string;
  align?: "left" | "right" | "center";
  render?: (row: TRow, index: number) => React.ReactNode;
};

export type DataTableProps<TRow extends Record<string, unknown>> = {
  rows?: TRow[];
  columns: TableColumn<TRow>[];
  defaultSortKey?: keyof TRow | string;
  defaultSortDir?: SortDir;
  onRowClick?: (row: TRow) => void;
  emptyMessage?: {
    title?: string;
    description?: string;
  };
};

// 정렬 함수
function sortRows<TRow extends Record<string, unknown>>(
  rows: TRow[],
  sortKey: keyof TRow | string,
  sortDir: SortDir
): TRow[] {
  const arr = [...rows];
  arr.sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    const av = a[sortKey as keyof TRow];
    const bv = b[sortKey as keyof TRow];

    // null/undefined 처리
    if (av == null && bv == null) return 0;
    if (av == null) return 1 * dir;
    if (bv == null) return -1 * dir;

    // boolean
    if (typeof av === "boolean" && typeof bv === "boolean") {
      return (Number(av) - Number(bv)) * dir;
    }
    // number
    if (typeof av === "number" && typeof bv === "number") {
      return (av - bv) * dir;
    }
    // string
    const as = String(av);
    const bs = String(bv);
    return as.localeCompare(bs, "ko-KR") * dir;
  });
  return arr;
}

function DataTable<TRow extends Record<string, unknown>>({
  rows = [],
  columns,
  defaultSortKey,
  defaultSortDir = "desc",
  onRowClick,
  emptyMessage,
}: DataTableProps<TRow>) {
  const [sortKey, setSortKey] = useState<keyof TRow | string>(
    defaultSortKey || (columns[0]?.key ?? "")
  );
  const [sortDir, setSortDir] = useState<SortDir>(defaultSortDir);

  const sorted = useMemo(() => {
    if (!rows || rows.length === 0) return [];
    const sortedRows = sortRows(rows, sortKey, sortDir);
    return sortedRows;
  }, [rows, sortKey, sortDir]);

  const onClickHeader = (key: keyof TRow | string, sortable?: boolean) => {
    if (sortable === false) return;

    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      // 첫 번째 row가 있고 숫자 타입이면 desc, 아니면 asc
      const firstRow = rows && rows.length > 0 ? rows[0] : null;
      if (firstRow && typeof firstRow[key as keyof TRow] === "number") {
        setSortDir("desc");
      } else {
        setSortDir("asc");
      }
    }
  };

  const getRowKey = (row: TRow, index: number): string => {
    // id가 있어도 같은 id가 여러 번 올 수 있으므로 index를 붙여 유일 키 보장
    if ("id" in row && typeof row.id === "string") {
      return `${row.id}-${index}`;
    }
    if ("no" in row && typeof row.no === "number") {
      return `${row.no}-${index}`;
    }
    return `row-${index}`;
  };

  return (
    <section className="w-full">
      {/* 테이블 */}
      <div className="overflow-hidden rounded-md">
        <div className="overflow-x-auto">
          <table className="min-w-[1200px] w-full border-collapse">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-border">
                {columns.map((col) => {
                  const active = sortKey === col.key;
                  const align =
                    col.align === "right"
                      ? "text-right"
                      : col.align === "center"
                        ? "text-center"
                        : "text-left";
                  const sortable = col.sortable !== false;

                  return (
                    <th
                      key={String(col.key)}
                      className={[
                        "px-4 py-3 text-xs font-semibold text-slate-600",
                        "whitespace-nowrap select-none",
                        col.className ?? "",
                        align,
                      ].join(" ")}
                    >
                      {!sortable ? (
                        <span className="inline-flex items-center gap-1">
                          {col.label}
                          {col.labelTooltip && (
                            <InfoTooltip
                              content={col.labelTooltip}
                              contentClassName="max-w-[260px]"
                            />
                          )}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onClickHeader(col.key, sortable)}
                          className={[
                            "inline-flex items-center gap-1.5 rounded-md px-1 py-1",
                            "hover:text-slate-900 transition",
                            active ? "text-slate-900" : "",
                          ].join(" ")}
                          title="정렬"
                        >
                          <span className="inline-flex items-center gap-1">
                            {col.label}
                            {col.labelTooltip && (
                              <InfoTooltip
                                content={col.labelTooltip}
                                contentClassName="max-w-[260px]"
                              />
                            )}
                          </span>
                          {active ? (
                            sortDir === "asc" ? (
                              <ArrowUp className="h-3.5 w-3.5 text-slate-400" />
                            ) : (
                              <ArrowDown className="h-3.5 w-3.5 text-slate-400" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                          )}
                        </button>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="bg-background">
              {sorted.map((row, index) => (
                <tr
                  key={getRowKey(row, index)}
                  className={[
                    "border-b border-slate-100 transition-colors",
                    onRowClick ? "hover:bg-slate-50/50 cursor-pointer" : "",
                  ].join(" ")}
                  onClick={() => onRowClick?.(row)}
                >
                  {columns.map((col) => {
                    if (col.render) {
                      return (
                        <td
                          key={String(col.key)}
                          className={[
                            "px-4 py-4 text-sm text-slate-700",
                            col.align === "right"
                              ? "text-right"
                              : col.align === "center"
                                ? "text-center"
                                : "text-left",
                          ].join(" ")}
                        >
                          {col.render(row, index)}
                        </td>
                      );
                    }

                    const value = row[col.key as keyof TRow];
                    return (
                      <td
                        key={String(col.key)}
                        className={[
                          "px-4 py-4 text-sm text-slate-700",
                          col.align === "right"
                            ? "text-right"
                            : col.align === "center"
                              ? "text-center"
                              : "text-left",
                        ].join(" ")}
                      >
                        {value != null ? String(value) : "-"}
                      </td>
                    );
                  })}
                </tr>
              ))}

              {sorted.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-6 py-16 text-center"
                  >
                    <div className="text-sm font-semibold text-slate-700">
                      {emptyMessage?.title || "검색 결과가 없습니다."}
                    </div>
                    {emptyMessage?.description && (
                      <div className="mt-1 text-xs text-slate-500">
                        {emptyMessage.description}
                      </div>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default DataTable;

