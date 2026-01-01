"use client";

import * as React from "react";
import { Search, SlidersHorizontal } from "lucide-react";

export default function SearchPillBar({
  onSearch,
  onOpenFilters,
}: {
  onSearch?: (payload: { q: string; apiKey: string }) => void;
  onOpenFilters?: () => void;
}) {
  const [q, setQ] = React.useState("");
  const [apiKey, setApiKey] = React.useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.({ q, apiKey });
  };

  return (
    <form onSubmit={submit} className="w-full" aria-label="YouTube 검색 바">
      <div className="relative flex w-full items-stretch rounded-full border border-border bg-background shadow-sm">
        <div className="flex min-w-0 flex-1 items-stretch">
          {/* API Key (왼쪽으로 이동) */}
          <div className="flex w-[280px] max-w-[40vw] flex-col justify-center px-6 py-3">
            <label
              htmlFor="apiKey"
              className="text-xs font-semibold text-foreground/70"
            >
              API Key
            </label>
            <input
              id="apiKey"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="YouTube API Key 입력"
              className="mt-0.5 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>

          <Divider />

          {/* 검색어 (오른쪽으로 이동) */}
          <div className="flex min-w-0 flex-1 flex-col justify-center px-6 py-3">
            <label htmlFor="q" className="text-xs font-semibold text-foreground/70">
              검색어
            </label>
            <input
              id="q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="예: 고양이 브이로그"
              className="mt-0.5 w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* 오른쪽 아이콘 영역: 필터 + 검색 */}
        <div className="flex items-center gap-2 pr-2">
          <button
            type="button"
            onClick={onOpenFilters}
            className="grid h-12 w-12 place-items-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:bg-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/40"
            aria-label="필터 열기"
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
            <Search className="h-5 w-5" />
          </button>
        </div>
      </div>
    </form>
  );
}

function Divider() {
  return <div className="my-3 w-px bg-border" aria-hidden="true" />;
}
