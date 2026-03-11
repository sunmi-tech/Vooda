"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Info } from "lucide-react";
import SummaryCard from "../_components/SummaryCard";
import AnalyticsChart from "../_components/AnalyticsChart";
import RankingCard from "../_components/RankingCard";
import DeviceRankingCard from "../_components/DeviceRankingCard";
import { useSubscription } from "@/hooks/useSubscription";

/** 실제 분석 데이터 조회 가능 플랜 */
const ANALYTICS_PLAN_IDS = ["business_all", "pro_links"] as const;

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

/** 예시 데이터 (business_all, pro_links 외 플랜용) - 고정값으로 일관된 UI */
function getExampleAnalyticsData(): AnalyticsData {
  const today = new Date();
  const formatDay = (d: Date) => d.toISOString().slice(0, 10);
  const formatMonth = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

  const daily7: AnalyticsData["daily7"] = [];
  const dailyValues = [142, 168, 135, 189, 156, 172, 148];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    daily7.push({
      date: formatDay(d),
      views: dailyValues[6 - i] ?? 150,
      visitors: Math.floor((dailyValues[6 - i] ?? 150) * 0.65),
      clicks: Math.floor((dailyValues[6 - i] ?? 150) * 0.12),
    });
  }

  const monthly: AnalyticsData["monthly"] = [];
  const monthlyValues = [920, 1150, 980, 1320, 1080, 1240];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    monthly.push({
      date: formatMonth(d),
      views: monthlyValues[5 - i] ?? 1100,
      visitors: Math.floor((monthlyValues[5 - i] ?? 1100) * 0.68),
      clicks: Math.floor((monthlyValues[5 - i] ?? 1100) * 0.15),
    });
  }

  return {
    kpi: {
      views: 2840,
      visitors: 1920,
      clicks: 342,
      ctr: 2.4,
    },
    topLinks: [
      { title: "유튜브 채널", clicks: 89 },
      { title: "인스타그램 프로필", clicks: 67 },
      { title: "상품 구매 링크", clicks: 54 },
      { title: "블로그 포스트", clicks: 42 },
      { title: "후원 링크", clicks: 31 },
    ],
    deviceRank: [
      { device: "mobile", clicks: 198 },
      { device: "desktop", clicks: 112 },
      { device: "tablet", clicks: 32 },
    ],
    daily7,
    monthly,
  };
}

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
  const { data: subscription } = useSubscription();
  const canViewRealAnalytics =
    (subscription?.status === "active" || subscription?.status === "trialing") &&
    subscription?.plan_id != null &&
    ANALYTICS_PLAN_IDS.includes(subscription.plan_id as (typeof ANALYTICS_PLAN_IDS)[number]);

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

  // 2) pageId로 analytics 데이터 조회 (business_all, pro_links만 실제 데이터)
  const {
    data: realAnalyticsData,
    isLoading: isAnalyticsLoading,
  } = useQuery({
    queryKey: ["analytics", pageData?.page?.id],
    queryFn: () => fetchAnalyticsData(pageData!.page.id, handle),
    staleTime: 1 * 60 * 1000, // 1분
    enabled: canViewRealAnalytics && !!pageData?.page?.id && !!handle,
  });

  // 권한 없으면 예시 데이터 사용 (메모이제이션으로 불필요한 재생성 방지)
  const exampleData = useMemo(() => getExampleAnalyticsData(), []);
  const analyticsData = canViewRealAnalytics ? realAnalyticsData : exampleData;
  const isExampleData = !canViewRealAnalytics;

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
        {isExampleData && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
            <Info className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-900">예시 데이터입니다</p>
              <p className="mt-1 text-sm text-amber-800">
                실제 분석 데이터는 Business 또는 Pro Links 구독 회원만 이용할 수 있습니다.
              </p>
              <Link
                href="/membership"
                className="mt-2 inline-block text-sm font-semibold text-amber-700 hover:text-amber-800 underline"
              >
                구독하기 →
              </Link>
            </div>
          </div>
        )}
        <SummaryCard
          kpi={analyticsData?.kpi}
          isLoading={canViewRealAnalytics && isAnalyticsLoading}
        />
        <AnalyticsChart
          dailyData={analyticsData?.daily7}
          monthlyData={analyticsData?.monthly}
          isLoading={canViewRealAnalytics && isAnalyticsLoading}
        />
        <RankingCard
          topLinks={analyticsData?.topLinks}
          isLoading={canViewRealAnalytics && isAnalyticsLoading}
        />
        <DeviceRankingCard
          deviceRank={analyticsData?.deviceRank}
          isLoading={canViewRealAnalytics && isAnalyticsLoading}
        />
      </div>
    </div>
  );
}
