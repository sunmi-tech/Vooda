"use client";

import { useState } from "react";
import { HelpCircle } from "lucide-react";

type Row = {
  rank: number;
  device: string;
  clicks: number;
};

export default function DeviceRankingCard() {
  const [showTooltip, setShowTooltip] = useState(false);
  const updatedAt = "2026.01.24. 19:12 기준";

  const rows: Row[] = [
    { rank: 1, device: "모바일", clicks: 391 },
    { rank: 2, device: "데스크톱", clicks: 250 },
    { rank: 3, device: "태블릿", clicks: 88 },
    { rank: 4, device: "기타", clicks: 75 },
  ];

  return (
    <div className="w-full rounded-md bg-white">
      {/* Header */}
      <div className="px-6 pt-6">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            기기별 top 5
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
                오늘 발생한 기기별 클릭 수 기준입니다.
                <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-900"></div>
              </div>
            )}
          </div>
        </div>
        <p className="mt-1 text-xs text-slate-500">{updatedAt}</p>
      </div>

      {/* List */}
      <div className="mt-4">
        {rows.map((r, idx) => (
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

            {/* Device */}
            <div className="min-w-0 flex-1">
              <div
                className="truncate text-sm text-slate-900"
                title={r.device}
              >
                {r.device}
              </div>
            </div>

            {/* Clicks */}
            <div className="w-14 shrink-0 text-right text-sm font-semibold text-slate-900 tabular-nums">
              {r.clicks}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
