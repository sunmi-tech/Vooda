"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";

// ApexCharts는 클라이언트 사이드에서만 동작하므로 dynamic import 사용
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

type PeriodType = "daily" | "monthly";

type AnalyticsChartProps = {
  dailyData?: Array<{
    date: string;
    views: number; // 일별 조회수
    visitors: number; // 일별 방문자
    clicks: number;
  }>;
  monthlyData?: Array<{
    date: string;
    views: number; // 월별 조회수
    visitors: number; // 월별 방문자
    clicks: number;
  }>;
  isLoading?: boolean;
};

export default function AnalyticsChart({ dailyData, monthlyData, isLoading }: AnalyticsChartProps) {
  const [period, setPeriod] = useState<PeriodType>("daily");

  // API 데이터 사용
  const chartData = useMemo(() => {
    if (isLoading) {
      return [];
    }

    if (period === "daily") {
      return dailyData ?? [];
    } else {
      return monthlyData ?? [];
    }
  }, [period, dailyData, monthlyData, isLoading]);

  const chartOptions = useMemo(() => ({
    chart: {
      type: "line" as const,
      height: 350,
      toolbar: {
        show: false,
      },
      zoom: {
        enabled: false,
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "smooth" as const,
      width: 2,
    },
    markers: {
      size: 4,
      hover: {
        size: 6,
      },
    },
    plotOptions: {
      bar: {
        columnWidth: "60%",
      },
    },
    xaxis: {
      categories: chartData.map((d) => d.date),
      labels: {
        style: {
          fontSize: "12px",
          colors: "#6B7280",
        },
      },
    },
    yaxis: {
      labels: {
        style: {
          fontSize: "12px",
          colors: "#6B7280",
        },
      },
      axisBorder: {
        show: true,
        color: "#E5E7EB",
      },
      axisTicks: {
        show: true,
        color: "#E5E7EB",
      },
    },
    colors: ["rgba(123,123,124,0.8)", "#0035AA", "#10B981"],
    legend: {
      position: "top" as const,
      horizontalAlign: "right" as const,
    },
    grid: {
      borderColor: "#E5E7EB",
      strokeDashArray: 4,
    },
    tooltip: {
      theme: "light",
      style: {
        fontSize: "12px",
      },
      fillSeriesColor: false,
      backgroundColor: "#ffffff",
      borderColor: "#E5E7EB",
      borderWidth: 1,
    },
  }), [chartData]);

  const series = useMemo(() => [
    {
      name: "조회수",
      type: "column" as const,
      data: chartData.map((d) => d.views ?? 0),
    },
    {
      name: "방문자",
      type: "column" as const,
      data: chartData.map((d) => d.visitors ?? 0),
    },
    {
      name: "클릭",
      type: "line" as const,
      data: chartData.map((d) => d.clicks ?? 0),
    },
  ], [chartData]);

  return (
    <div className="w-full rounded-md bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5">
        <h2 className="text-base font-semibold text-slate-900">통계 차트</h2>

        {/* Period Selector */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPeriod("daily")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              period === "daily"
                ? "bg-blue-500 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            일별
          </button>
          <button
            type="button"
            onClick={() => setPeriod("monthly")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              period === "monthly"
                ? "bg-blue-500 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            월별
          </button>
        </div>
      </div>

      {/* Chart */}
      <div className="px-6 py-6">
        {isLoading ? (
          <div className="h-[350px] flex items-center justify-center text-sm text-slate-400">
            로딩 중...
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-[350px] flex items-center justify-center text-sm text-slate-400">
            데이터가 없습니다.
          </div>
        ) : typeof window !== "undefined" ? (
          <Chart
            options={chartOptions}
            series={series}
            type="line"
            height={350}
          />
        ) : null}
      </div>
    </div>
  );
}
