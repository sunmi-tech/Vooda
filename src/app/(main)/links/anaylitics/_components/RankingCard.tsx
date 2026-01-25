"use client";

import { useState } from "react";
import { HelpCircle } from "lucide-react";

type Row = {
  rank: number;
  title: string;
  clicks: number;
  href?: string;
};

type RankingCardProps = {
  topLinks?: Array<{
    title: string;
    clicks: number;
    href?: string;
  }>;
  isLoading?: boolean;
};

export default function RankingCard({ topLinks, isLoading }: RankingCardProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const updatedAt = new Date().toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }) + " 기준";

  const rows: Row[] = isLoading
    ? []
    : (topLinks ?? []).map((link, index) => ({
        rank: index + 1,
        title: link.title || "제목 없음",
        clicks: link.clicks ?? 0,
        href: link.href,
      }));

  return (
    <div className="w-full rounded-md bg-white">
      {/* Header */}
      <div className="px-6 pt-6">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            상위링크 top 5
          </h2>
          <div className="relative">
            <button
              type="button"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors"
              aria-label="도움말"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
            {showTooltip && (
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-3 py-2 bg-slate-900 text-white text-xs rounded-md whitespace-nowrap z-10">
                오늘 발생한 링크 클릭 수 기준입니다.
                <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-900"></div>
              </div>
            )}
          </div>
        </div>
        <p className="mt-1 text-xs text-slate-500">{updatedAt}</p>
      </div>

      {/* List */}
      <div className="mt-4">
        {isLoading ? (
          <div className="px-6 py-4 text-center text-sm text-slate-400">로딩 중...</div>
        ) : rows.length === 0 ? (
          <div className="px-6 py-4 text-center text-sm text-slate-400">데이터가 없습니다.</div>
        ) : (
          rows.map((r, idx) => (
          <div
            key={r.rank}
            className={`flex items-center gap-4 px-6 py-4 ${
              idx !== 0 ? "border-t border-slate-100" : ""
            }`}
          >
            {/* Rank */}
            <div className="w-5 shrink-0 text-sm font-semibold text-red-500">
              {r.rank}
            </div>

            {/* Title */}
            <div className="min-w-0 flex-1">
              {r.href ? (
                <a
                  href={r.href}
                  className="block truncate text-sm text-slate-900 hover:underline"
                  title={r.title}
                >
                  {r.title}
                </a>
              ) : (
                <div
                  className="truncate text-sm text-slate-900"
                  title={r.title}
                >
                  {r.title}
                </div>
              )}
            </div>

            {/* Clicks */}
            <div className="w-14 shrink-0 text-right text-sm font-semibold text-slate-900 tabular-nums">
              {r.clicks}
            </div>
          </div>
          ))
        )}
      </div>
    </div>
  );
}
