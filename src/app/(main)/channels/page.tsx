"use client";

import SearchPillBar from "@/app/_components/SearchPillBar";
import { Filters } from "@/types/channels";
import {
  DEFAULT_FILTERS,
  FILTER_OPTIONS,
  FILTER_FIELDS,
} from "@/libs/constants/channels";

export default function ChannelsPage() {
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
        <h1>채널찾기</h1>
      </div>
    </>
  );
}
