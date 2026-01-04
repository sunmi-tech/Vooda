"use client";

import { useState } from "react";
import SearchPillBar from "@/app/_components/SearchPillBar";
import DataTable from "@/app/_components/DataTable";
import { Filters, VideoRow as ChannelRow } from "@/types/channels";
import {
  DEFAULT_FILTERS,
  FILTER_OPTIONS,
  FILTER_FIELDS,
  CHANNEL_TABLE_COLUMNS,
} from "@/libs/constants/channels";

export default function ChannelsPage() {
  const [rows, setRows] = useState<ChannelRow[] | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = ({
    q,
    apiKey,
    filters,
  }: {
    q: string;
    apiKey: string;
    filters: Filters;
  }) => {
    console.log("채널 검색:", { q, apiKey, filters });
    // TODO: 채널 검색 API 호출 구현
    setError("채널 검색 기능은 준비 중입니다.");
  };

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
          <DataTable
            rows={rows}
            columns={CHANNEL_TABLE_COLUMNS}
            defaultSortKey="Subscribers"
            defaultSortDir="desc"
            onRowClick={(row) => {
              window.open(
                `https://www.youtube.com/channel/${row.id}`,
                "_blank"
              );
            }}
            emptyMessage={{
              title: "검색 결과가 없습니다.",
              description: "다른 키워드로 시도해보세요.",
            }}
          />
        )}
      </div>
    </>
  );
}
