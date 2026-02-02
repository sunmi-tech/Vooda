"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import SearchPillBar from "@/app/_components/SearchPillBar";
import DataTable from "@/app/_components/DataTable";
import { Filters, VideoRow as ChannelRow } from "@/types/channels";
import {
  DEFAULT_FILTERS,
  FILTER_OPTIONS,
  FILTER_FIELDS,
  CHANNEL_TABLE_COLUMNS,
} from "@/libs/constants/channels";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

export default function ChannelsPage() {
  const router = useRouter();
  const { checkAuth } = useRequireAuth({
    redirectPath: "/channels",
    requireConsent: true,
  });
  const [rows, setRows] = useState<ChannelRow[] | undefined>(undefined);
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
    useDefaultKey: boolean;
  } | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const observerTarget = useRef<HTMLDivElement>(null);

  // 캐시 키 생성
  const getCacheKey = (q: string, filters: Filters, useDefaultKey: boolean) => {
    return `channels_${q}_${JSON.stringify(filters)}_${useDefaultKey}`;
  };

  // 24시간 캐시에서 데이터 가져오기
  const getCachedData = (
    cacheKey: string
  ): { data: ChannelRow[]; timestamp: number } | null => {
    if (typeof window === "undefined") return null;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (!cached) return null;

      const { data, timestamp } = JSON.parse(cached);
      const now = Date.now();
      const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24시간

      if (now - timestamp < CACHE_DURATION) {
        return { data, timestamp };
      } else {
        localStorage.removeItem(cacheKey);
        return null;
      }
    } catch {
      return null;
    }
  };

  // 캐시에 데이터 저장
  const setCachedData = (cacheKey: string, data: ChannelRow[]) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        cacheKey,
        JSON.stringify({ data, timestamp: Date.now() })
      );
    } catch {
      // localStorage 용량 초과 등 에러 무시
    }
  };

  const loadMore = useCallback(async () => {
    if (!currentSearch || !nextPageToken || loadingMore) return;

    setLoadingMore(true);

    try {
      const response = await fetch("/api/youtube/channels", {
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

      const newResults = data.data as ChannelRow[];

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

  // 무한 스크롤: .env API 키 사용 시 비활성화
  useInfiniteScroll(observerTarget, {
    onReach: loadMore,
    enabled:
      !!nextPageToken &&
      !loadingMore &&
      !!currentSearch &&
      !currentSearch.useDefaultKey,
  });

  const handleSearch = async ({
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
      setError("검색어를 입력해주세요.");
      return;
    }

    if (!useDefaultKey && !apiKey?.trim()) {
      setError("검색어와 API 키를 입력해주세요.");
      return;
    }

    // .env API 키를 사용하지 않는 경우 (사용자가 직접 검색 버튼을 눌렀을 때)에만 로그인/동의 체크
    if (!useDefaultKey) {
      const isAuthorized = await checkAuth();
      if (!isAuthorized) {
        return;
      }
    }

    setLoading(true);
    setError(null);

    // .env API 키 사용 시 무한스크롤 비활성화 (nextPageToken을 undefined로 설정)
    setNextPageToken(undefined);

    const cacheKey = getCacheKey(q, filters, useDefaultKey);

    // 캐시에서 데이터 확인
    const cached = getCachedData(cacheKey);
    if (cached) {
      setRows(cached.data);
      // .env API 키 사용 시 nextPageToken 없음
      setNextPageToken(useDefaultKey ? undefined : undefined);
      setCurrentSearch({ q, apiKey: apiKey || "", filters, useDefaultKey });
      setLoading(false);
      return;
    }

    // useDefaultKey가 true면 apiKey를 전달하지 않음 (서버에서 .env 키 사용)
    const searchPayload = useDefaultKey
      ? { q, filters }
      : { q, apiKey: apiKey!, filters };

    setCurrentSearch({ q, apiKey: apiKey || "", filters, useDefaultKey });

    try {
      const response = await fetch("/api/youtube/channels", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(searchPayload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "검색 중 오류가 발생했습니다.");
      }

      const results = data.data as ChannelRow[];
      setRows(results);

      // .env API 키 사용 시 무한스크롤 비활성화
      setNextPageToken(useDefaultKey ? undefined : data.nextPageToken);

      // .env API 키 사용 시에만 캐시 저장
      if (useDefaultKey) {
        setCachedData(cacheKey, results);
      }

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

  // 첫 렌더링 시 "고양이" 검색
  useEffect(() => {
    if (isInitialLoad) {
      setIsInitialLoad(false);
      handleSearch({
        q: "고양이",
        filters: DEFAULT_FILTERS,
        useDefaultKey: true,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        {/* 경쟁 채널 추가 버튼 */}
        <div className="mb-5 flex justify-end">
          <button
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
            경쟁 채널 추가
          </button>
        </div>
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
              columns={CHANNEL_TABLE_COLUMNS}
              defaultSortKey="Subscribers"
              defaultSortDir="desc"
              onRowClick={(row) => router.push(`/channels/${row.id}`)}
              emptyMessage={{
                title: "검색 결과가 없습니다.",
                description: "다른 키워드로 시도해보세요.",
              }}
            />
            {nextPageToken && !currentSearch?.useDefaultKey && (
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
