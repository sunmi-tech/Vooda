"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import SearchPillBar from "@/app/_components/SearchPillBar";
import DataTable from "@/app/_components/DataTable";
import { Filters, VideoRow as ChannelRow } from "@/types/channels";
import type { ChannelDetailResponse } from "@/app/api/youtube/channels/[id]/route";
import type { SavedChannelPayload } from "@/app/api/youtube/saved-channels/route";
import {
  DEFAULT_FILTERS,
  FILTER_OPTIONS,
  FILTER_FIELDS,
  CHANNEL_TABLE_COLUMNS,
} from "@/libs/constants/channels";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useToast } from "@/app/_components/ui/toast";

const CHANNELS_CACHE_DURATION_MS = 24 * 60 * 60 * 1000;

type SearchParams = {
  q: string;
  apiKey: string;
  filters: Filters;
  useDefaultKey: boolean;
};

type ChannelsPageResult = {
  data: ChannelRow[];
  nextPageToken?: string;
};

function rowToDetailResponse(row: ChannelRow): ChannelDetailResponse {
  return {
    ...row,
    description: "",
  };
}

function getChannelsQueryKey(search: SearchParams) {
  return [
    "channels",
    "search",
    search.q,
    search.filters,
    search.useDefaultKey,
    search.apiKey,
  ] as const;
}

function useChannelsSearchCache() {
  const getCacheKey = useCallback(
    (q: string, filters: Filters, useDefaultKey: boolean) =>
      `channels_${q}_${JSON.stringify(filters)}_${useDefaultKey}`,
    []
  );

  const getCachedData = useCallback(
    (cacheKey: string): { data: ChannelRow[]; timestamp: number } | null => {
      if (typeof window === "undefined") return null;
      try {
        const cached = localStorage.getItem(cacheKey);
        if (!cached) return null;
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < CHANNELS_CACHE_DURATION_MS)
          return { data, timestamp };
        localStorage.removeItem(cacheKey);
        return null;
      } catch {
        return null;
      }
    },
    []
  );

  const setCachedData = useCallback(
    (cacheKey: string, data: ChannelRow[]) => {
      if (typeof window === "undefined") return;
      try {
        localStorage.setItem(
          cacheKey,
          JSON.stringify({ data, timestamp: Date.now() })
        );
      } catch {
        /* ignore */
      }
    },
    []
  );

  return { getCacheKey, getCachedData, setCachedData };
}

export default function ChannelsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { checkAuth } = useRequireAuth({
    redirectPath: "/channels",
    requireConsent: true,
  });
  const { getCacheKey, getCachedData, setCachedData } =
    useChannelsSearchCache();
  const { toast } = useToast();

  const [currentSearch, setCurrentSearch] = useState<SearchParams | null>({
    q: "고양이",
    apiKey: "",
    filters: DEFAULT_FILTERS,
    useDefaultKey: true,
  });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const observerTarget = useRef<HTMLDivElement>(null);

  const toggleSelection = useCallback((id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const columnsWithSelection = useMemo(
    () =>
      CHANNEL_TABLE_COLUMNS.map((col) =>
        col.key === "_select"
          ? {
              ...col,
              render: (row: ChannelRow) => (
                <div className="flex justify-center">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer"
                    aria-label={`${row.channelName} 선택`}
                    checked={selectedIds.has(row.id)}
                    onChange={(e) => toggleSelection(row.id, e.target.checked)}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              ),
            }
          : col
      ),
    [selectedIds, toggleSelection]
  );

  const channelsQuery = useInfiniteQuery({
    queryKey: currentSearch ? getChannelsQueryKey(currentSearch) : ["channels", "search", "disabled"],
    queryFn: async ({ pageParam }) => {
      if (!currentSearch) throw new Error("검색 조건이 없습니다.");
      const payload = currentSearch.useDefaultKey
        ? { q: currentSearch.q, filters: currentSearch.filters }
        : {
            q: currentSearch.q,
            apiKey: currentSearch.apiKey,
            filters: currentSearch.filters,
            pageToken: pageParam as string | undefined,
          };
      const res = await fetch("/api/youtube/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "검색 중 오류가 발생했습니다.");
      return {
        data: json.data as ChannelRow[],
        nextPageToken: json.nextPageToken,
      } as ChannelsPageResult;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      currentSearch?.useDefaultKey ? undefined : lastPage.nextPageToken,
    enabled: !!currentSearch,
    staleTime: 5 * 60 * 1000,
  });

  const rows = channelsQuery.data?.pages
    ? channelsQuery.data.pages.flatMap((page, pageIndex) => {
        const offset = channelsQuery.data.pages
          .slice(0, pageIndex)
          .reduce((sum, p) => sum + p.data.length, 0);
        return page.data.map((row, i) => ({ ...row, no: offset + i + 1 }));
      })
    : undefined;

  const nextPageToken = channelsQuery.data?.pages?.length
    ? channelsQuery.data.pages[channelsQuery.data.pages.length - 1].nextPageToken
    : undefined;
  /** 다음 페이지가 있을 수 있는지 (자체 API 키 검색일 때만) */
  const hasMorePages =
    !!nextPageToken &&
    !!currentSearch &&
    !currentSearch.useDefaultKey;
  /** 스크롤로 다음 페이지 요청 가능 여부 (로딩 중이면 중복 요청 방지로 false) */
  const canFetchNextPage =
    hasMorePages && !channelsQuery.isFetchingNextPage;

  useInfiniteScroll(observerTarget, {
    onReach: () => channelsQuery.fetchNextPage(),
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
      const cacheKey = getCacheKey(q, filters, useDefaultKey);

      if (useDefaultKey) {
        const cached = getCachedData(cacheKey);
        if (cached?.data.length) {
          queryClient.setQueryData(
            getChannelsQueryKey({ q, apiKey: apiKeyVal, filters, useDefaultKey }),
            {
              pages: [
                { data: cached.data, nextPageToken: undefined },
              ],
              pageParams: [undefined],
            }
          );
          setCurrentSearch({ q, apiKey: apiKeyVal, filters, useDefaultKey });
          return;
        }
      }

      setCurrentSearch({ q, apiKey: apiKeyVal, filters, useDefaultKey });
    },
    [checkAuth, getCacheKey, getCachedData, queryClient, toast]
  );

  useEffect(() => {
    if (!rows?.length || !currentSearch?.useDefaultKey) return;
    const cacheKey = getCacheKey(
      currentSearch.q,
      currentSearch.filters,
      currentSearch.useDefaultKey
    );
    setCachedData(cacheKey, rows);
  }, [rows, currentSearch, getCacheKey, setCachedData]);

  useEffect(() => {
    if (!rows?.length) return;
    rows.forEach((row) => {
      queryClient.setQueryData(
        ["channel", row.id],
        rowToDetailResponse(row)
      );
    });
  }, [rows, queryClient]);

  useEffect(() => {
    if (!(channelsQuery.error instanceof Error)) return;
    const msg = channelsQuery.error.message;
    const displayMessage =
      msg.includes("API key not valid") || msg.includes("keyInvalid")
        ? "API 키가 올바르지 않습니다.\n유효한 YouTube API 키를 입력해주세요."
        : msg;
    toast({ message: displayMessage, variant: "error" });
  }, [channelsQuery.error, toast]);

  const loading = channelsQuery.isPending && !channelsQuery.isFetchingNextPage;

  const handleSaveChannels = useCallback(async () => {
    const isAuthorized = await checkAuth();
    if (!isAuthorized) return;
    if (!rows?.length) {
      toast({ message: "저장할 채널이 없습니다.", variant: "error" });
      return;
    }
    const toSave = rows.filter((r) => selectedIds.has(r.id));
    if (toSave.length === 0) {
      toast({ message: "저장할 채널을 선택해주세요.", variant: "error" });
      return;
    }
    const payload: SavedChannelPayload[] = toSave.map((row) => ({
      channel_id: row.id,
      title: row.channelName,
      thumbnail_url: row.profileImageUrl || null,
      subscriber_count: row.Subscribers,
      view_count: row.TotalViews,
      video_count: row.TotalVideos,
      published_at: row.ChannelCreationDate || null,
    }));
    try {
      const res = await fetch("/api/youtube/saved-channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channels: payload }),
      });
      const json = await res.json();
      if (!res.ok) {
        const errMsg =
          json.error === "UNAUTHORIZED"
            ? "로그인이 필요합니다."
            : typeof json.error === "string"
              ? json.error
              : typeof json.detail === "string"
                ? json.detail
                : (json.detail as { message?: string } | null)?.message ?? "저장에 실패했습니다.";
        toast({ message: errMsg, variant: "error" });
        return;
      }
      toast({ message: `${json.savedCount}개 채널을 저장했습니다.`, variant: "success" });
      setSelectedIds(new Set());
    } catch {
      toast({ message: "저장 중 오류가 발생했습니다.", variant: "error" });
    }
  }, [checkAuth, rows, selectedIds, toast]);

  return (
    <>
      <SearchPillBar
        defaultFilters={DEFAULT_FILTERS}
        filterOptions={FILTER_OPTIONS}
        filterFields={FILTER_FIELDS}
        onSearch={handleSearch}
      />
      <div className="mx-auto w-full max-w-[1400px] px-4 py-8">
        <div className="mb-5 flex justify-end">
          <button
            type="button"
            onClick={handleSaveChannels}
            className="
              inline-flex items-center gap-2
              rounded-lg px-5 py-2.5
              text-sm font-medium
            text-white bg-primary
              shadow-sm transition hover:bg-primary/90
              active:scale-[0.98]
              focus:outline-none focus:ring-2 focus:ring-primary/40
              "
          >
            <span className="text-sm leading-none">＋</span>
            채널 모으기
          </button>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-sm text-slate-600">검색 중</div>
          </div>
        ) : (
          <>
            <DataTable
              rows={rows}
              columns={columnsWithSelection}
              defaultSortKey="Subscribers"
              defaultSortDir="desc"
              onRowClick={(row) => router.push(`/channels/${row.id}`)}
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
                {channelsQuery.isFetchingNextPage && (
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
