import {
  Filters,
  ContentsType,
  UploadFrequency,
  AverageViews,
  Subs,
} from "@/types/channels";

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
