"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import SearchPillBar from "@/app/_components/SearchPillBar";
import DataTable from "@/app/_components/DataTable";
import { Filters } from "@/types/videosType";
import { VideoRow } from "@/types/videosType";
import {
  DEFAULT_FILTERS,
  FILTER_OPTIONS,
  FILTER_FIELDS,
  VIDEO_TABLE_COLUMNS,
} from "@/libs/constants/videos";
import type { Metadata } from "next";


export const metadata: Metadata = {
  title: "YouTube 채널 검색 · 조회수 분석 | Vooda",
  description:
    "조회수, 업로드 날짜, 정렬 필터를 활용해 YouTube 채널을 검색하고 트렌드 채널을 분석해보세요.",
};

export default function VideosPage() {
  const [rows, setRows] = useState<VideoRow[] | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(
    undefined
  );
  const [currentSearch, setCurrentSearch] = useState<{
    q: string;
    apiKey: string;
    filters: Filters;
  } | null>(null);
  const observerTarget = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (!currentSearch || !nextPageToken || loadingMore) return;

    setLoadingMore(true);

    try {
      const response = await fetch("/api/youtube/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: currentSearch.q,
          apiKey: currentSearch.apiKey,
          filters: currentSearch.filters,
          pageToken: nextPageToken,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "추가 검색 중 오류가 발생했습니다.");
      }

      const newResults = data.data as VideoRow[];

      // 새 결과에 번호를 이어서 부여 (함수형 업데이트 사용)
      setRows((prev) => {
        const existingIds = new Set(prev?.map((r) => r.id) || []);
        // 중복 제거: 이미 존재하는 ID는 제외
        const uniqueNewResults = newResults.filter(
          (row) => !existingIds.has(row.id)
        );
        const currentNo = prev?.length || 0;
        const numberedResults = uniqueNewResults.map((row, index) => ({
          ...row,
          no: currentNo + index + 1,
        }));
        return [...(prev || []), ...numberedResults];
      });
      setNextPageToken(data.nextPageToken);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "추가 검색 중 오류가 발생했습니다.";
      setError(message);
    } finally {
      setLoadingMore(false);
    }
  }, [currentSearch, nextPageToken, loadingMore]);

  const handleSearch = async ({
    q,
    apiKey,
    filters,
  }: {
    q: string;
    apiKey: string;
    filters: Filters;
  }) => {
    if (!q.trim() || !apiKey.trim()) {
      setError("검색어와 API 키를 입력해주세요.");
      return;
    }

    setLoading(true);
    setError(null);
    setNextPageToken(undefined);
    setCurrentSearch({ q, apiKey, filters });

    try {
      const response = await fetch("/api/youtube/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ q, apiKey, filters }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "검색 중 오류가 발생했습니다.");
      }

      const results = data.data as VideoRow[];
      setRows(results);
      setNextPageToken(data.nextPageToken);
      if (results.length === 0) {
        setError("검색 결과가 없습니다.");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "검색 중 오류가 발생했습니다.";
      setError(message);
      setRows(undefined);
      setNextPageToken(undefined);
    } finally {
      setLoading(false);
    }
  };

  // Intersection Observer로 스크롤 감지
  useEffect(() => {
    if (!nextPageToken || loadingMore || !currentSearch) {
      return;
    }

    const currentTarget = observerTarget.current;
    if (!currentTarget) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (
          entry.isIntersecting &&
          nextPageToken &&
          !loadingMore &&
          currentSearch
        ) {
          loadMore();
        }
      },
      {
        threshold: 0.1,
        rootMargin: "200px",
      }
    );

    observer.observe(currentTarget);

    return () => {
      observer.disconnect();
    };
  }, [nextPageToken, loadMore, loadingMore, currentSearch]);

  return (
    <>
      <SearchPillBar
        defaultFilters={DEFAULT_FILTERS}
        filterOptions={FILTER_OPTIONS}
        filterFields={FILTER_FIELDS}
        onSearch={handleSearch}
      />
      <div className="mx-auto w-full max-w-[1400px] px-4 py-8">
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-sm text-slate-600">검색 중</div>
          </div>
        ) : (
          <>
            <DataTable
              rows={rows}
              columns={VIDEO_TABLE_COLUMNS}
              defaultSortKey="views"
              defaultSortDir="desc"
              onRowClick={(row) => {
                window.open(
                  `https://www.youtube.com/watch?v=${row.id}`,
                  "_blank"
                );
              }}
              emptyMessage={{
                title: "검색 결과가 없습니다.",
                description: "다른 키워드로 시도해보세요.",
              }}
            />
            {nextPageToken && (
              <div
                ref={observerTarget}
                className="flex items-center justify-center py-8 min-h-[100px]"
              >
                {loadingMore && (
                  <div className="text-sm text-slate-600">
                    더 불러오는 중...
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
