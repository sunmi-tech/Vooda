"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import SearchPillBar from "@/app/_components/SearchPillBar";
import DataTable from "@/app/_components/DataTable";
import { Filters } from "@/types/videosType";
import { VideoRow } from "@/types/videosType";
import FloatingQuickActions from "./_components/FloatingQuickActions";
import {
  DEFAULT_FILTERS,
  FILTER_OPTIONS,
  FILTER_FIELDS,
  VIDEO_TABLE_COLUMNS,
} from "@/libs/constants/videos";
export default function VideosPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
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
    useDefaultKey: boolean;
  } | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const observerTarget = useRef<HTMLDivElement>(null);

  // 캐시 키 생성
  const getCacheKey = (q: string, filters: Filters, useDefaultKey: boolean) => {
    return `videos_${q}_${JSON.stringify(filters)}_${useDefaultKey}`;
  };

  // 24시간 캐시에서 데이터 가져오기
  const getCachedData = (
    cacheKey: string
  ): { data: VideoRow[]; timestamp: number } | null => {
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
  const setCachedData = (cacheKey: string, data: VideoRow[]) => {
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

  // 로그인 및 동의 여부 체크
  const checkAuthAndConsent = async (): Promise<boolean> => {
    // 세션 로딩 중이면 대기
    if (status === "loading") {
      return false;
    }

    // 로그인하지 않았으면 로그인 페이지로 리다이렉트
    if (status === "unauthenticated" || !session) {
      router.push("/login?redirect=/videos");
      return false;
    }

    // 동의 여부 체크 (세션에서 직접 확인)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const consentComplete = (session as any)?.consentComplete === true;
    if (!consentComplete) {
      router.push("/signup/consent");
      return false;
    }

    return true;
  };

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
      const isAuthorized = await checkAuthAndConsent();
      if (!isAuthorized) {
        return;
      }
    }

    setLoading(true);
    setError(null);

    // .env API 키 사용 시 무한스크롤 비활성화 (nextPageToken을 undefined로 설정)
    if (useDefaultKey) {
      setNextPageToken(undefined);
    } else {
      setNextPageToken(undefined);
    }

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
      const response = await fetch("/api/youtube/search", {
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

      const results = data.data as VideoRow[];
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

  // Intersection Observer로 스크롤 감지 (.env API 키 사용 시 비활성화)
  useEffect(() => {
    if (
      !nextPageToken ||
      loadingMore ||
      !currentSearch ||
      currentSearch.useDefaultKey
    ) {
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
          currentSearch &&
          !currentSearch.useDefaultKey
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
      <FloatingQuickActions />
    </>
  );
}
