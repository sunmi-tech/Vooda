"use client";

import { useState } from "react";
import {
  Filters,
  UploadDate,
  VideoLength,
  Views,
  Subs,
} from "@/types/videosType";
import { TableColumn } from "@/app/_components/DataTable";
import { VideoRow } from "@/types/videosType";
import Image from "next/image";
import { formatNumber, formatDate, formatDuration } from "@/utils/format";
import ImageModal from "@/app/_components/ui/ImageModal";

export const DEFAULT_FILTERS: Filters = {
  uploadDate: null,
  videoLength: null,
  views: null,
  subs: null,
};

export type FilterOption<T> = {
  value: T;
  label: string;
};

export const UPLOAD_DATE_OPTIONS: FilterOption<UploadDate>[] = [
  { value: null, label: "선택 안 함" },
  { value: "1d", label: "최근 1일" },
  { value: "1w", label: "최근 1주" },
  { value: "1m", label: "최근 1개월" },
  { value: "1y", label: "최근 1년" },
];

export const VIDEO_LENGTH_OPTIONS: FilterOption<VideoLength>[] = [
  { value: null, label: "선택 안 함" },
  { value: "shorts", label: "쇼츠" },
  { value: "lt4", label: "4분 미만" },
  { value: "lt20", label: "20분 미만" },
  { value: "gte20", label: "20분 이상" },
];

export const VIEWS_OPTIONS: FilterOption<Views>[] = [
  { value: null, label: "선택 안 함" },
  { value: "gte1k", label: "1천 이상" },
  { value: "gte10k", label: "1만 이상" },
  { value: "gte100k", label: "10만 이상" },
];

export const SUBS_OPTIONS: FilterOption<Subs>[] = [
  { value: null, label: "선택 안 함" },
  { value: "lt10k", label: "1만 미만" },
  { value: "lt100k", label: "10만 미만" },
  { value: "gte100k", label: "10만 이상" },
];

export const FILTER_OPTIONS = {
  uploadDate: UPLOAD_DATE_OPTIONS,
  videoLength: VIDEO_LENGTH_OPTIONS,
  views: VIEWS_OPTIONS,
  subs: SUBS_OPTIONS,
} as const;

export type FilterFieldKey = keyof Filters;

export const FILTER_FIELDS: Array<{
  key: FilterFieldKey;
  title: string;
}> = [
  { key: "uploadDate", title: "업로드 날짜" },
  { key: "videoLength", title: "영상 길이" },
  { key: "views", title: "조회수" },
  { key: "subs", title: "구독자 수" },
] as const;

// 썸네일 클릭 핸들러를 포함한 컴포넌트
function ThumbnailWithModal({ row }: { row: VideoRow }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="flex items-center gap-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsModalOpen(true);
          }}
          className="relative h-20 w-40 overflow-hidden rounded-lg ring-1 ring-black/5 transition-transform hover:scale-105 cursor-pointer"
          aria-label={`${row.title} 썸네일 확대`}
        >
          <Image
            src={row.thumbnailUrl}
            alt={row.title}
            fill
            className="object-cover"
            sizes="160px"
            quality={95}
            priority={false}
          />
          <div className="absolute bottom-1 right-1 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            {formatDuration(row.durationSec)}
          </div>
        </button>
        <div className="min-w-0">
          <div className="line-clamp-2 text-sm font-semibold text-slate-900">
            {row.title}
          </div>
        </div>
      </div>
      <ImageModal
        open={isModalOpen}
        imageUrl={row.thumbnailUrl}
        alt={row.title}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}

// Videos 테이블 컬럼 정의
export const VIDEO_TABLE_COLUMNS: TableColumn<VideoRow>[] = [
  {
    key: "no",
    label: "NO",
    className: "w-[70px]",
    align: "center",
    sortable: false,
    render: (row, index) => (
      <div className="text-center text-sm font-semibold text-slate-700">
        {index + 1}
      </div>
    ),
  },
  {
    key: "title",
    label: "썸네일 / 제목",
    className: "min-w-[420px]",
    align: "left",
    sortable: false,
    render: (row) => <ThumbnailWithModal row={row} />,
  },
  {
    key: "channelName",
    label: "채널명",
    className: "min-w-[180px]",
    align: "left",
    sortable: false,
    render: (row) => (
      <div className="text-sm font-semibold text-slate-800">
        {row.channelName}
      </div>
    ),
  },
  {
    key: "views",
    label: "조회수",
    className: "w-[130px]",
    align: "right",
    sortable: true,
    render: (row) => (
      <div className="text-right text-sm text-slate-700">
        {formatNumber(row.views)}
      </div>
    ),
  },
  {
    key: "subscribers",
    label: "구독자",
    className: "w-[130px]",
    align: "right",
    sortable: true,
    render: (row) => (
      <div className="text-right text-sm text-slate-700">
        {formatNumber(row.subscribers)}
      </div>
    ),
  },
  {
    key: "likes",
    label: "좋아요",
    className: "w-[120px]",
    align: "right",
    sortable: true,
    render: (row) => (
      <div className="text-right text-sm text-slate-700">
        {formatNumber(row.likes)}
      </div>
    ),
  },
  {
    key: "comments",
    label: "댓글",
    className: "w-[110px]",
    align: "right",
    sortable: true,
    render: (row) => (
      <div className="text-right text-sm text-slate-700">
        {formatNumber(row.comments)}
      </div>
    ),
  },
  {
    key: "durationSec",
    label: "영상 길이",
    className: "w-[130px]",
    align: "center",
    sortable: true,
    render: (row) => (
      <div className="text-center text-sm text-slate-700">
        {formatDuration(row.durationSec)}
      </div>
    ),
  },
  {
    key: "license",
    label: "라이선스",
    className: "w-[120px]",
    align: "center",
    sortable: true,
    render: (row) => (
      <div className="text-center text-sm text-slate-700">
        {row.license === "creativeCommon" ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
            Creative Commons
          </span>
        ) : row.license === "youtube" ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            표준
          </span>
        ) : (
          <span className="text-slate-400">—</span>
        )}
      </div>
    ),
  },
  {
    key: "publishedAt",
    label: "게시일",
    className: "w-[140px]",
    align: "center",
    sortable: true,
    render: (row) => (
      <div className="text-center text-sm text-slate-700">
        {formatDate(row.publishedAt)}
      </div>
    ),
  },
];
