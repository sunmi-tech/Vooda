"use client";

import Image from "next/image";
import * as React from "react";
import { useMemo, useState } from "react";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { formatNumber, formatDate, formatDuration } from "@/utils/format";
import { Badge } from "@/app/_components/ui/Badge";
import { VideoRow, Props } from "@/types/videosType";

const DEMO_ROWS: VideoRow[] = [
  {
    id: "v1",
    no: 1,
    thumbnailUrl:
      "https://images.unsplash.com/photo-1520975869011-7b1f6f14e2e1?w=640&q=80&auto=format&fit=crop",
    title: "유튜브 검색기 만들기: API 키 발급부터 UI까지",
    channelName: "Vooda Dev",
    views: 245678,
    subscribers: 18300,
    publishedAt: "2026-01-01",
    durationSec: 742,
    likes: 3921,
    comments: 188,
    captions: true,
  },
  {
    id: "v2",
    no: 2,
    thumbnailUrl:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=640&q=80&auto=format&fit=crop",
    title: "Next.js 15 App Router 테이블 성능 최적화 팁",
    channelName: "Front Notes",
    views: 98765,
    subscribers: 62100,
    publishedAt: "2025-12-29",
    durationSec: 512,
    likes: 1550,
    comments: 74,
    captions: false,
  },
  {
    id: "v3",
    no: 3,
    thumbnailUrl:
      "https://images.unsplash.com/photo-1518779578993-ec3579fee39f?w=640&q=80&auto=format&fit=crop",
    title: "React Query로 검색 결과 캐싱/무한스크롤 구성",
    channelName: "TanStack Lab",
    views: 43210,
    subscribers: 12000,
    publishedAt: "2025-12-20",
    durationSec: 1089,
    likes: 980,
    comments: 39,
    captions: true,
  },
];

type SortKey =
  | "no"
  | "title"
  | "channelName"
  | "views"
  | "subscribers"
  | "publishedAt"
  | "durationSec"
  | "likes"
  | "comments"
  | "captions";

type SortDir = "asc" | "desc";

// 정렬 함수
function sortRows(
  rows: VideoRow[],
  sortKey: SortKey,
  sortDir: SortDir
): VideoRow[] {
  const arr = [...rows];
  arr.sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    const av = a[sortKey];
    const bv = b[sortKey];

    // boolean
    if (typeof av === "boolean" && typeof bv === "boolean") {
      return (Number(av) - Number(bv)) * dir;
    }
    // number
    if (typeof av === "number" && typeof bv === "number") {
      return (av - bv) * dir;
    }
    // string
    const as = String(av);
    const bs = String(bv);
    return as.localeCompare(bs, "ko-KR") * dir;
  });
  return arr;
}

// 테이블 셀 렌더링 헬퍼 함수
function renderTableCell(row: VideoRow, key: SortKey): React.ReactNode {
  switch (key) {
    case "no":
      return (
        <td className="px-4 py-4 text-center text-sm font-semibold text-slate-700">
          {row.no}
        </td>
      );
    case "title":
      return (
        <td className="px-4 py-4">
          <div className="flex items-start gap-3">
            <div className="relative h-12 w-20 overflow-hidden rounded-lg ring-1 ring-black/5">
              <Image
                src={row.thumbnailUrl}
                alt={row.title}
                fill
                className="object-cover"
                sizes="80px"
              />
              <div className="absolute bottom-1 right-1 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {formatDuration(row.durationSec)}
              </div>
            </div>
            <div className="min-w-0">
              <div className="line-clamp-2 text-sm font-semibold text-slate-900">
                {row.title}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                게시 {formatDate(row.publishedAt)}
              </div>
            </div>
          </div>
        </td>
      );
    case "channelName":
      return (
        <td className="px-4 py-4 text-sm text-slate-700">
          <div className="font-semibold text-slate-800">{row.channelName}</div>
        </td>
      );
    case "views":
      return (
        <td className="px-4 py-4 text-right text-sm text-slate-700">
          {formatNumber(row.views)}
        </td>
      );
    case "subscribers":
      return (
        <td className="px-4 py-4 text-right text-sm text-slate-700">
          {formatNumber(row.subscribers)}
        </td>
      );
    case "publishedAt":
      return (
        <td className="px-4 py-4 text-center text-sm text-slate-700">
          {formatDate(row.publishedAt)}
        </td>
      );
    case "durationSec":
      return (
        <td className="px-4 py-4 text-center text-sm text-slate-700">
          {formatDuration(row.durationSec)}
        </td>
      );
    case "likes":
      return (
        <td className="px-4 py-4 text-right text-sm text-slate-700">
          {formatNumber(row.likes)}
        </td>
      );
    case "comments":
      return (
        <td className="px-4 py-4 text-right text-sm text-slate-700">
          {formatNumber(row.comments)}
        </td>
      );
    case "captions":
      return (
        <td className="px-4 py-4 text-center">
          <Badge on={row.captions} onText="있음" offText="없음" />
        </td>
      );
  }
}

export default function VideoResultTable({ rows }: Props) {
  const data = rows?.length ? rows : DEMO_ROWS;

  const [sortKey, setSortKey] = useState<SortKey>("views");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const sorted = useMemo(
    () => sortRows(data, sortKey, sortDir),
    [data, sortKey, sortDir]
  );

  const headers: Array<{
    key: SortKey;
    label: string;
    className?: string;
    align?: "left" | "right" | "center";
  }> = [
    { key: "no", label: "NO", className: "w-[70px]", align: "center" },
    {
      key: "title",
      label: "썸네일 / 제목",
      className: "min-w-[420px]",
      align: "left",
    },
    {
      key: "channelName",
      label: "채널명",
      className: "min-w-[180px]",
      align: "left",
    },
    { key: "views", label: "조회수", className: "w-[130px]", align: "right" },
    {
      key: "subscribers",
      label: "구독자",
      className: "w-[130px]",
      align: "right",
    },
    {
      key: "publishedAt",
      label: "게시일",
      className: "w-[140px]",
      align: "center",
    },
    {
      key: "durationSec",
      label: "영상 길이",
      className: "w-[130px]",
      align: "center",
    },
    { key: "likes", label: "좋아요", className: "w-[120px]", align: "right" },
    { key: "comments", label: "댓글", className: "w-[110px]", align: "right" },
    { key: "captions", label: "자막", className: "w-[110px]", align: "center" },
  ];

  const onClickHeader = (k: SortKey) => {
    if (sortKey === k) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(k);
      // 숫자컬럼은 desc 기본이 보기 편함
      const numericLike = [
        "views",
        "subscribers",
        "likes",
        "comments",
        "durationSec",
        "no",
      ] as SortKey[];
      setSortDir(numericLike.includes(k) ? "desc" : "asc");
    }
  };

  return (
    <section className="w-full">
      {/* 테이블 */}
      <div className="overflow-hidden rounded-md ">
        <div className="overflow-x-auto">
          <table className="min-w-[1200px] w-full border-collapse">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-border">
                {headers.map((h) => {
                  const active = sortKey === h.key;
                  const align =
                    h.align === "right"
                      ? "text-right"
                      : h.align === "center"
                      ? "text-center"
                      : "text-left";

                  return (
                    <th
                      key={h.key}
                      className={[
                        "px-4 py-3 text-xs font-semibold text-slate-600",
                        "whitespace-nowrap select-none",
                        h.className ?? "",
                        align,
                      ].join(" ")}
                    >
                      <button
                        type="button"
                        onClick={() => onClickHeader(h.key)}
                        className={[
                          "inline-flex items-center gap-1.5 rounded-md px-1 py-1",
                          "hover:text-slate-900 transition",
                          active ? "text-slate-900" : "",
                        ].join(" ")}
                        title="정렬"
                      >
                        <span>{h.label}</span>
                        {active ? (
                          sortDir === "asc" ? (
                            <ArrowUp className="h-3.5 w-3.5 text-slate-400" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-slate-400" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                        )}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="bg-background">
              {sorted.map((r) => (
                <tr key={r.id} className="border-b border-slate-100">
                  {headers.map((h) => (
                    <React.Fragment key={h.key}>
                      {renderTableCell(r, h.key)}
                    </React.Fragment>
                  ))}
                </tr>
              ))}

              {sorted.length === 0 && (
                <tr>
                  <td
                    colSpan={headers.length}
                    className="px-6 py-16 text-center"
                  >
                    <div className="text-sm font-semibold text-slate-700">
                      검색 결과가 없습니다.
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      다른 키워드로 시도해보세요.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
