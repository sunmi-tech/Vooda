import SummaryCard from "./_components/SummaryCard";
import AnalyticsChart from "./_components/AnalyticsChart";
import RankingCard from "./_components/RankingCard";

export default function LinksManagePage() {
  return (
    <>
      <div className="max-w-[1000px] mx-auto mt-6 mb-10 space-y-6">
        <SummaryCard />
        <AnalyticsChart />
        <RankingCard />
      </div>
    </>
  );
}
