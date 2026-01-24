import { Metadata } from "next";
import SummaryCard from "./_components/SummaryCard";
import AnalyticsChart from "./_components/AnalyticsChart";
import RankingCard from "./_components/RankingCard";
import DeviceRankingCard from "./_components/DeviceRankingCard";

export const metadata: Metadata = {
  title: "링크 관리 | Vooda",
  description: "링크 통계 및 분석을 확인하고 관리하세요.",
};

export default function LinksManagePage() {
  return (
    <>
      <div className="max-w-[1000px] mx-auto mt-6 mb-10 space-y-6">
        <SummaryCard />
        <AnalyticsChart />
        <RankingCard />
        <DeviceRankingCard />
      </div>
    </>
  );
}
