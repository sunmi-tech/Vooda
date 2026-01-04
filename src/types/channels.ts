// 검색바 필터 타입
export type ContentsType = "shorts" | "long" | "mix" | null;
export type UploadFrequency = "weekly" | "3perWeek" | "daily" | null; // 주 1회 이상, 주 3회 이상, 거의 매일
export type AverageViews = "gte1k" | "gte5k" | "gte10k" | "gte100k" | null; // 1천+, 5천+, 1만+, 10만+
export type Subs = "lt1k" | "1k-10k" | "10k-100k" | "100k-1m" | "gte1m" | null; // 0~1천, 1천~1만, 1만~10만, 10만~100만, 100만+

export type Filters = {
  contentsType: ContentsType;
  uploadFrequency: UploadFrequency;
  averageViews: AverageViews;
  subs: Subs;
};

// 테이블 타입
export type VideoRow = {
  id: string;
  no: number;
  profileImageUrl: string;
  channelName: string;
  ChannelCreationDate: string;
  Subscribers: number;
  TotalViews: number;
  TotalVideos: number;
  ViewsperSubscriber: number;
};

export type Props = {
  rows?: VideoRow[];
};
