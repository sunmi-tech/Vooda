// 검색바 필터 타입
export type UploadDate = "1d" | "1w" | "1m" | "1y" | null;
export type VideoLength = "shorts" | "lt4" | "lt20" | "gte20" | null;
export type Views = "gte1k" | "gte10k" | "gte100k" | null;
export type Subs = "lt10k" | "lt100k" | "gte100k" | null;

export type Filters = {
  uploadDate: UploadDate;
  videoLength: VideoLength;
  views: Views;
  subs: Subs;
};

// 테이블 타입
export type VideoRow = {
  id: string;
  no: number;
  thumbnailUrl: string;
  title: string;
  channelId?: string;
  channelName: string;
  views: number;
  subscribers: number;
  publishedAt: string; // "2026-01-02"
  durationSec: number; // seconds
  likes: number;
  comments: number;
  license?: string; // "youtube" | "creativeCommon"
};

export type Props = {
  rows?: VideoRow[];
};
