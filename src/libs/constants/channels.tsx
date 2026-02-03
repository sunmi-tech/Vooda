import {
  Filters,
  ContentsType,
  UploadFrequency,
  AverageViews,
  Subs,
  VideoRow as ChannelRow,
} from "@/types/channels";
import { TableColumn } from "@/app/_components/DataTable";
import Image from "next/image";
import { formatNumber, formatDate } from "@/utils/format";

export const DEFAULT_FILTERS: Filters = {
  contentsType: null,
  uploadFrequency: null,
  averageViews: null,
  subs: null,
};

export type FilterOption<T> = {
  value: T;
  label: string;
};

export const CONTENTS_TYPE_OPTIONS: FilterOption<ContentsType>[] = [
  { value: null, label: "선택 안 함" },
  { value: "shorts", label: "쇼츠" },
  { value: "long", label: "롱" },
  { value: "mix", label: "혼합" },
];

export const UPLOAD_FREQUENCY_OPTIONS: FilterOption<UploadFrequency>[] = [
  { value: null, label: "선택 안 함" },
  { value: "weekly", label: "주 1회 이상" },
  { value: "3perWeek", label: "주 3회 이상" },
  { value: "daily", label: "거의 매일" },
];

export const AVERAGE_VIEWS_OPTIONS: FilterOption<AverageViews>[] = [
  { value: null, label: "선택 안 함" },
  { value: "gte1k", label: "1천+" },
  { value: "gte5k", label: "5천+" },
  { value: "gte10k", label: "1만+" },
  { value: "gte100k", label: "10만+" },
];

export const SUBS_OPTIONS: FilterOption<Subs>[] = [
  { value: null, label: "선택 안 함" },
  { value: "lt1k", label: "0~1천" },
  { value: "1k-10k", label: "1천~1만" },
  { value: "10k-100k", label: "1만~10만" },
  { value: "100k-1m", label: "10만~100만" },
  { value: "gte1m", label: "100만+" },
];

export const FILTER_OPTIONS = {
  contentsType: CONTENTS_TYPE_OPTIONS,
  uploadFrequency: UPLOAD_FREQUENCY_OPTIONS,
  averageViews: AVERAGE_VIEWS_OPTIONS,
  subs: SUBS_OPTIONS,
} as const;

export type FilterFieldKey = keyof Filters;

export const FILTER_FIELDS: Array<{
  key: FilterFieldKey;
  title: string;
}> = [
  { key: "contentsType", title: "콘텐츠 타입" },
  { key: "uploadFrequency", title: "업로드 빈도" },
  { key: "averageViews", title: "평균 조회수" },
  { key: "subs", title: "구독자 수" },
] as const;

// Channels 테이블 컬럼 정의
export const CHANNEL_TABLE_COLUMNS: TableColumn<ChannelRow>[] = [
  {
    key: "_select",
    label: "선택",
    className: "w-[60px]",
    align: "center",
    sortable: false,
    render: (row) => (
      <div className="flex justify-center">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer"
          aria-label={`${row.channelName} 선택`}
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    ),
  },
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
    key: "channelName",
    label: "프로필 / 채널명",
    className: "min-w-[300px]",
    align: "left",
    sortable: false,
    render: (row) => (
      <div className="flex items-center gap-3">
        <div className="relative h-12 w-12 overflow-hidden rounded-full ring-1 ring-black/5">
          <Image
            src={row.profileImageUrl}
            alt={row.channelName}
            fill
            className="object-cover"
            sizes="48px"
          />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-slate-900">
            {row.channelName}
          </div>
        </div>
      </div>
    ),
  },
  {
    key: "Subscribers",
    label: "구독자",
    className: "w-[130px]",
    align: "right",
    sortable: true,
    render: (row) => (
      <div className="text-right text-sm text-slate-700">
        {formatNumber(row.Subscribers)}
      </div>
    ),
  },
  {
    key: "TotalViews",
    label: "총 조회수",
    className: "w-[130px]",
    align: "right",
    sortable: true,
    render: (row) => (
      <div className="text-right text-sm text-slate-700">
        {formatNumber(row.TotalViews)}
      </div>
    ),
  },
  {
    key: "TotalVideos",
    label: "총 영상 수",
    className: "w-[130px]",
    align: "right",
    sortable: true,
    render: (row) => (
      <div className="text-right text-sm text-slate-700">
        {formatNumber(row.TotalVideos)}
      </div>
    ),
  },
  {
    key: "ViewsperSubscriber",
    label: "구독자 대비 조회수 (%)",
    labelTooltip:
      "값이 높을수록 구독자 수에 비해 영상이 잘 퍼지고 있는 채널입니다.",
    className: "w-[140px]",
    align: "right",
    sortable: true,
    render: (row) => (
      <div className="text-right text-sm text-slate-700">
        {row.ViewsperSubscriber > 0
          ? `${formatNumber(Number((row.ViewsperSubscriber * 100).toFixed(1)))}%`
          : "—"}
      </div>
    ),
  },
  {
    key: "ChannelCreationDate",
    label: "채널 생성일",
    className: "w-[140px]",
    align: "center",
    sortable: true,
    render: (row) => (
      <div className="text-center text-sm text-slate-700">
        {formatDate(row.ChannelCreationDate)}
      </div>
    ),
  },
];
