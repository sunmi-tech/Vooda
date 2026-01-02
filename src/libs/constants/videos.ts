import {
  Filters,
  UploadDate,
  VideoLength,
  Views,
  Subs,
} from "@/types/videosType";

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
