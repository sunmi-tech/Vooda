"use client";

import { useState } from "react";
import SearchPillBar from "@/app/_components/SearchPillBar";
import VideosTable from "@/app/(main)/videos/_components/VideosTable";
import { Filters } from "@/types/videosType";
import { VideoRow } from "@/types/videosType";

export default function VideosPage() {
  const [rows, setRows] = useState<VideoRow[] | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      if (results.length === 0) {
        setError("검색 결과가 없습니다.");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "검색 중 오류가 발생했습니다.";
      setError(message);
      setRows(undefined);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SearchPillBar onSearch={handleSearch} />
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
          <VideosTable rows={rows} />
        )}
      </div>
    </>
  );
}
