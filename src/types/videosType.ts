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