"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import SearchPillBar from "@/app/_components/SearchPillBar";
import DataTable from "@/app/_components/DataTable";
import { Filters } from "@/types/videosType";
import { VideoRow } from "@/types/videosType";
import type { VideoDetailResponse } from "@/app/api/youtube/videos/[id]/route";
import {
  DEFAULT_FILTERS,
  FILTER_OPTIONS,
  FILTER_FIELDS,
  VIDEO_TABLE_COLUMNS,
} from "@/libs/constants/videos";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useToast } from "@/app/_components/ui/toast";
import {
  getSearchCacheKey,
  getCachedSearchData,
  setCachedSearchData,
} from "@/utils/search-cache";

type SearchParams = {
  q: string;
  apiKey: string;
  filters: Filters;
  useDefaultKey: boolean;
  requestId?: string;
};

type VideosPageResult = {
  data: VideoRow[];
  nextPageToken?: string;
};

function rowToDetailResponse(row: VideoRow): VideoDetailResponse {
  return {
    id: row.id,
    title: row.title,
    description: "",
    channelId: row.channelId || "",
    channelName: row.channelName,
    thumbnailUrl: row.thumbnailUrl,
    publishedAt: row.publishedAt,
    views: row.views,
    likes: row.likes,
    comments: row.comments,
    durationSec: row.durationSec,
    categoryId: undefined,
  };
}

function getVideosQueryKey(search: SearchParams) {
  return [
    "videos",
    "search",
    search.q,
    search.filters,
    search.useDefaultKey,
    search.apiKey,
    search.requestId,
  ] as const;
}

export default function VideosPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { checkAuth } = useRequireAuth({
    redirectPath: "/videos",
    requireConsent: true,
  });
  const { toast } = useToast();

  const [currentSearch, setCurrentSearch] = useState<SearchParams | null>({
    q: "__MOST_POPULAR__",
    apiKey: "",
    filters: DEFAULT_FILTERS,
    useDefaultKey: true,
  });
  const observerTarget = useRef<HTMLDivElement>(null);

  const videosQuery = useInfiniteQuery({
    queryKey: currentSearch ? getVideosQueryKey(currentSearch) : ["videos", "search", "disabled"],
    queryFn: async ({ pageParam }) => {
      if (!currentSearch) throw new Error("검색 조건이 없습니다.");
      
      // mostPopular인 경우
      if (currentSearch.q === "__MOST_POPULAR__" && currentSearch.useDefaultKey) {
        const res = await fetch("/api/youtube/most-popular?maxResults=50");
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "인기 영상 가져오기 중 오류가 발생했습니다.");
        return {
          data: json.data as VideoRow[],
          nextPageToken: undefined,
        } as VideosPageResult;
      }

      // 일반 검색인 경우
      const payload = currentSearch.useDefaultKey
        ? {
          q: currentSearch.q,
          filters: currentSearch.filters,
          requestId: currentSearch.requestId,
        }
        : {
          q: currentSearch.q,
          apiKey: currentSearch.apiKey,
          filters: currentSearch.filters,
          pageToken: pageParam as string | undefined,
          requestId: currentSearch.requestId,
        };
      const res = await fetch("/api/youtube/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        router.push(`/login?redirect=${encodeURIComponent("/videos")}`);
        throw new Error("UNAUTHORIZED");
      }
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "검색 중 오류가 발생했습니다.");
      return {
        data: json.data as VideoRow[],
        nextPageToken: json.nextPageToken,
      } as VideosPageResult;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      currentSearch?.useDefaultKey || currentSearch?.q === "__MOST_POPULAR__" 
        ? undefined 
        : lastPage.nextPageToken,
    enabled: !!currentSearch,
    staleTime: 5 * 60 * 1000,
  });

  const rows = videosQuery.data?.pages
    ? videosQuery.data.pages.flatMap((page, pageIndex) => {
      const offset = videosQuery.data.pages
        .slice(0, pageIndex)
        .reduce((sum, p) => sum + p.data.length, 0);
      return page.data.map((row, i) => ({ ...row, no: offset + i + 1 }));
    })
    : undefined;

  const nextPageToken = videosQuery.data?.pages?.length
    ? videosQuery.data.pages[videosQuery.data.pages.length - 1].nextPageToken
    : undefined;
  /** 다음 페이지가 있을 수 있는지 (자체 API 키 검색일 때만) */
  const hasMorePages =
    !!nextPageToken &&
    !!currentSearch &&
    !currentSearch.useDefaultKey;
  /** 스크롤로 다음 페이지 요청 가능 여부 (로딩 중이면 중복 요청 방지로 false) */
  const canFetchNextPage =
    hasMorePages && !videosQuery.isFetchingNextPage;

  useInfiniteScroll(observerTarget, {
    onReach: () => videosQuery.fetchNextPage(),
    enabled: canFetchNextPage,
  });

  const handleSearch = useCallback(
    async ({
      q,
      apiKey,
      filters,
      useDefaultKey = false,
    }: {
      q: string;
      apiKey?: string;
      filters: Filters;
      useDefaultKey?: boolean;
    }) => {
      if (!q.trim()) {
        toast({ message: "검색어를 입력해주세요.", variant: "error" });
        return;
      }
      if (!useDefaultKey && !apiKey?.trim()) {
        toast({ message: "검색어와 API 키를 입력해주세요.", variant: "error" });
        return;
      }
      if (!useDefaultKey) {
        const isAuthorized = await checkAuth();
        if (!isAuthorized) return;
      }
      const apiKeyVal = apiKey ?? "";
      const cacheKey = getSearchCacheKey("videos", q, filters, useDefaultKey);

      const requestId = crypto.randomUUID();

      if (useDefaultKey) {
        const cached = getCachedSearchData<VideoRow>(cacheKey);
        if (cached?.data.length) {
          queryClient.setQueryData(
            getVideosQueryKey({ q, apiKey: apiKeyVal, filters, useDefaultKey, requestId }),
            {
              pages: [
                { data: cached.data, nextPageToken: undefined },
              ],
              pageParams: [undefined],
            }
          );
          setCurrentSearch({ q, apiKey: apiKeyVal, filters, useDefaultKey, requestId });
          return;
        }
      }

      setCurrentSearch({ q, apiKey: apiKeyVal, filters, useDefaultKey, requestId });
    },
    [checkAuth, queryClient, toast]
  );

  useEffect(() => {
    if (!rows?.length || !currentSearch?.useDefaultKey) return;
    const cacheKey = getSearchCacheKey(
      "videos",
      currentSearch.q,
      currentSearch.filters,
      currentSearch.useDefaultKey
    );
    setCachedSearchData(cacheKey, rows);
  }, [rows, currentSearch]);

  useEffect(() => {
    if (!rows?.length) return;
    rows.forEach((row) => {
      queryClient.setQueryData(
        ["video", row.id],
        rowToDetailResponse(row)
      );
    });
  }, [rows, queryClient]);

  useEffect(() => {
    if (!(videosQuery.error instanceof Error)) return;
    const msg = videosQuery.error.message;
    const displayMessage =
      msg.includes("API key not valid") || msg.includes("keyInvalid")
        ? "API 키가 올바르지 않습니다.\n유효한 YouTube API 키를 입력해주세요."
        : msg;
    toast({ message: displayMessage, variant: "error" });
  }, [videosQuery.error, toast]);

  const loading = videosQuery.isPending && !videosQuery.isFetchingNextPage;

  return (
    <>
      <SearchPillBar
        defaultFilters={DEFAULT_FILTERS}
        filterOptions={FILTER_OPTIONS}
        filterFields={FILTER_FIELDS}
        onSearch={handleSearch}
      />
      {/* table */}
      <div className="mx-auto w-full max-w-[1400px] px-4 py-8">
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
              onRowClick={(row) => router.push(`/videos/${row.id}`)}
              emptyMessage={{
                title: "검색 결과가 없습니다.",
                description: "다른 키워드로 시도해보세요.",
              }}
            />
            {hasMorePages && (
              <div
                ref={observerTarget}
                className="flex min-h-[100px] items-center justify-center py-8"
              >
                {videosQuery.isFetchingNextPage && (
                  <div className="text-sm text-slate-600">더 불러오는 중...</div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
