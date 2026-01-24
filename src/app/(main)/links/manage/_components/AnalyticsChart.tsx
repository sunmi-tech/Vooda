"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

// ApexCharts는 클라이언트 사이드에서만 동작하므로 dynamic import 사용
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

type PeriodType = "daily" | "monthly";

export default function AnalyticsChart() {
  const [period, setPeriod] = useState<PeriodType>("daily");

  // 샘플 데이터 (실제로는 API에서 가져와야 함)
  const getSampleData = () => {
    const now = new Date();
    const data: { date: string; visitors: number; clicks: number }[] = [];

    if (period === "daily") {
      // 최근 7일 데이터
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        data.push({
          date: date.toISOString().split("T")[0],
          visitors: Math.floor(Math.random() * 100) + 10,
          clicks: Math.floor(Math.random() * 50) + 5,
        });
      }
    } else {
      // 최근 12개월 데이터
      for (let i = 11; i >= 0; i--) {
        const date = new Date(now);
        date.setMonth(date.getMonth() - i);
        data.push({
          date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
          visitors: Math.floor(Math.random() * 2000) + 500,
          clicks: Math.floor(Math.random() * 1000) + 200,
        });
      }
    }

    return data;
  };

  const chartData = getSampleData();

  const chartOptions = {
    chart: {
      type: "line",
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
      curve: "smooth",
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
    colors: ["rgba(123,123,124,0.8)", "#0035AA"],
    legend: {
      position: "top",
      horizontalAlign: "right",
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
  };

  const series = [
    {
      name: "방문자",
      type: "column",
      data: chartData.map((d) => d.visitors),
    },
    {
      name: "클릭",
      type: "line",
      data: chartData.map((d) => d.clicks),
    },
  ];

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
        {typeof window !== "undefined" && (
          <Chart
            options={chartOptions}
            series={series}
            type="line"
            height={350}
          />
        )}
      </div>
    </div>
  );
}
