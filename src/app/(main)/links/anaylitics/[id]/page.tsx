"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import SummaryCard from "../_components/SummaryCard";
import AnalyticsChart from "../_components/AnalyticsChart";
import RankingCard from "../_components/RankingCard";
import DeviceRankingCard from "../_components/DeviceRankingCard";

type PageData = {
  page: {
    id: string;
    handle: string;
    is_published: boolean;
  };
};

type RawAnalyticsData = {
  kpi: {
    views: number; // 누적 조회수
    visitors: number; // 누적 방문자 (is_visitor=true인 레코드 수)
    clicks: number;
    ctr: number;
  };
  topLinks: Array<{
    block_id: string;
    item_index: number;
    clicks: number;
  }>;
  deviceRank: Array<{
    device: string;
    clicks: number;
  }>;
  daily7: Array<{
    day: string;
    views: number; // 일별 조회수
    visitors: number; // 일별 방문자
    clicks: number;
  }>;
  monthly: Array<{
    month: string;
    views: number; // 월별 조회수
    visitors: number; // 월별 방문자
    clicks: number;
  }>;
};

type AnalyticsData = {
  kpi: {
    views: number; // 누적 조회수
    visitors: number; // 누적 방문자
    clicks: number;
    ctr: number;
  };
  topLinks: Array<{
    title: string;
    clicks: number;
    href?: string;
  }>;
  deviceRank: Array<{
    device: string;
    clicks: number;
  }>;
  daily7: Array<{
    date: string;
    views: number; // 일별 조회수
    visitors: number;
    clicks: number;
  }>;
  monthly: Array<{
    date: string;
    views: number; // 월별 조회수
    visitors: number;
    clicks: number;
  }>;
};

async function fetchPageData(handle: string): Promise<PageData> {
  const response = await fetch(`/api/page/${handle}`);
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("페이지를 찾을 수 없습니다.");
    }
    throw new Error("페이지 데이터를 불러오는데 실패했습니다.");
  }
  return response.json();
}

async function fetchAnalyticsData(pageId: string, handle: string): Promise<AnalyticsData> {
  const response = await fetch(`/api/page/anaylitics/${pageId}`);
  if (!response.ok) {
    throw new Error("분석 데이터를 불러오는데 실패했습니다.");
  }
  const raw: RawAnalyticsData = await response.json();
  
  // topLinks의 block_id로 블록 정보 가져오기
  const blockIds = raw.topLinks.map((link) => link.block_id);
  let blockMap = new Map<string, { id: string; type: string; data: any }>();
  
  if (blockIds.length > 0) {
    try {
      // /api/page/[handle]에서 블록 정보 가져오기
      const pageResponse = await fetch(`/api/page/${handle}`);
      if (pageResponse.ok) {
        const pageData: { blocks?: Array<{ id: string; type: string; data: any }> } = await pageResponse.json();
        if (pageData.blocks) {
          const relevantBlocks = pageData.blocks.filter((b) => blockIds.includes(b.id));
          blockMap = new Map(relevantBlocks.map((b) => [b.id, b]));
        }
      }
    } catch (error) {
      // 블록 정보 가져오기 실패 시 무시
    }
  }
  
  // 데이터 변환
  return {
    kpi: {
      views: raw.kpi.views ?? 0,
      visitors: raw.kpi.visitors ?? 0,
      clicks: raw.kpi.clicks ?? 0,
      ctr: raw.kpi.ctr ?? 0,
    },
    topLinks: raw.topLinks.map((link) => {
      const block = blockMap.get(link.block_id);
      let title = `블록 ${link.block_id.slice(0, 8)}...`;
      let href: string | undefined = undefined;
      
      if (block) {
        try {
          const data = typeof block.data === "string" ? JSON.parse(block.data) : block.data;
          
          if (block.type === "link") {
            title = data.title || data.heading || data.label || title;
            href = data.linkUrl || data.url || data.href;
          } else if (block.type === "purchase-link") {
            const items = data.purchaseItems || [];
            const itemIndex = link.item_index ?? 0;
            const item = items[itemIndex];
            if (item) {
              title = item.title || item.name || item.label || title;
              href = item.linkUrl || item.url || item.href;
            } else {
              // 아이템이 없으면 블록 자체의 title 사용
              title = data.title || data.heading || title;
            }
          } else if (block.type === "image") {
            const images = data.images || [];
            const itemIndex = link.item_index ?? 0;
            const item = images[itemIndex];
            if (item) {
              title = item.title || item.alt || item.label || title;
              href = item.linkUrl || item.url || item.href;
            } else {
              // 이미지가 없으면 블록 자체의 title 사용
              title = data.title || data.heading || title;
            }
          } else if (block.type === "schedule") {
            const items = data.scheduleItems || [];
            const itemIndex = link.item_index ?? 0;
            const item = items[itemIndex];
            if (item) {
              title = item.title || item.name || item.label || title;
              href = item.linkUrl || item.url || item.href;
            } else {
              // 아이템이 없으면 블록 자체의 title 사용
              title = data.title || data.heading || title;
            }
          } else {
            // 알 수 없는 타입이면 블록 데이터에서 title 찾기
            title = data.title || data.heading || data.label || title;
            href = data.linkUrl || data.url || data.href;
          }
        } catch (error) {
          // 블록 데이터 파싱 실패 시 기본값 사용
        }
      }
      
      return {
        title,
        clicks: link.clicks,
        href,
      };
    }),
    deviceRank: raw.deviceRank,
    daily7: raw.daily7.map((item) => {
      // RPC 함수가 visitors를 반환하지 않을 수 있으므로 안전하게 처리
      const visitors = (item as any).visitors ?? 0;
      const views = item.views ?? 0;
      return {
        date: item.day,
        views,
        visitors,
        clicks: item.clicks ?? 0,
      };
    }),
    monthly: raw.monthly.map((item) => {
      // RPC 함수가 visitors를 반환하지 않을 수 있으므로 안전하게 처리
      const visitors = (item as any).visitors ?? 0;
      const views = item.views ?? 0;
      return {
        date: item.month,
        views,
        visitors,
        clicks: item.clicks ?? 0,
      };
    }),
  };
}

export default function LinksAnalyticsPage() {
  const params = useParams();
  const handle = params?.id as string;

  // 1) handle로 page 데이터 조회
  const {
    data: pageData,
    isLoading: isPageLoading,
    error: pageError,
  } = useQuery({
    queryKey: ["page", handle],
    queryFn: () => fetchPageData(handle),
    staleTime: 5 * 60 * 1000,
    enabled: !!handle,
  });

  // 2) pageId로 analytics 데이터 조회
  const {
    data: analyticsData,
    isLoading: isAnalyticsLoading,
    error: analyticsError,
  } = useQuery({
    queryKey: ["analytics", pageData?.page?.id],
    queryFn: () => fetchAnalyticsData(pageData!.page.id, handle),
    staleTime: 1 * 60 * 1000, // 1분
    enabled: !!pageData?.page?.id && !!handle,
  });

  if (isPageLoading) {
    return (
      <div className="relative flex min-h-screen">
        <div className="flex-1 max-w-[1000px] mx-auto mt-6 mb-10">
          <div className="text-center text-slate-400">로딩 중...</div>
        </div>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="relative flex min-h-screen">
        <div className="flex-1 max-w-[1000px] mx-auto mt-6 mb-10">
          <div className="text-center text-slate-600">
            {pageError instanceof Error ? pageError.message : "페이지를 불러올 수 없습니다."}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen">
      <div className="flex-1 max-w-[1000px] mx-auto mt-6 mb-10 space-y-6">
        <SummaryCard
          kpi={analyticsData?.kpi}
          isLoading={isAnalyticsLoading}
        />
        <AnalyticsChart
          dailyData={analyticsData?.daily7}
          monthlyData={analyticsData?.monthly}
          isLoading={isAnalyticsLoading}
        />
        <RankingCard
          topLinks={analyticsData?.topLinks}
          isLoading={isAnalyticsLoading}
        />
        <DeviceRankingCard
          deviceRank={analyticsData?.deviceRank}
          isLoading={isAnalyticsLoading}
        />
      </div>
    </div>
  );
}
