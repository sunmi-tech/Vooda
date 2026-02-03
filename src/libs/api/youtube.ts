import { Filters } from "@/types/videosType";
import { VideoRow } from "@/types/videosType";
import { Filters as ChannelFilters, VideoRow as ChannelRow } from "@/types/channels";

// YouTube API 응답 타입
type YouTubeSearchResponse = {
  items: Array<{
    id: { videoId: string };
    snippet: {
      title: string;
      channelTitle: string;
      channelId?: string;
      publishedAt: string;
      thumbnails: {
        default?: { url: string };
        medium?: { url: string };
        high?: { url: string };
        standard?: { url: string };
        maxres?: { url: string };
      };
    };
  }>;
  nextPageToken?: string;
};

type YouTubeVideoResponse = {
  items: Array<{
    id: string;
    statistics: {
      viewCount: string;
      likeCount: string;
      commentCount: string;
    };
    contentDetails: {
      duration: string; // ISO 8601 (PT4M13S)
    };
    status?: {
      license?: string; // "youtube" | "creativeCommon"
    };
    snippet: {
      title: string;
      publishedAt: string;
      channelTitle: string;
      channelId?: string;
      categoryId?: string;
      thumbnails?: {
        default?: { url: string };
        medium?: { url: string };
        high?: { url: string };
        standard?: { url: string };
        maxres?: { url: string };
      };
    };
  }>;
};

// 필터를 YouTube API 파라미터로 변환
function buildSearchParams(
  q: string,
  filters: Filters,
  apiKey: string,
  pageToken?: string
): URLSearchParams {
  const params = new URLSearchParams({
    part: "snippet",
    q: q,
    type: "video",
    key: apiKey,
    maxResults: "50",
    order: "relevance",
  });

  if (pageToken) {
    params.set("pageToken", pageToken);
  }

  // 업로드 날짜 필터
  if (filters.uploadDate) {
    const now = new Date();
    let daysAgo = 0;
    switch (filters.uploadDate) {
      case "1d":
        daysAgo = 1;
        break;
      case "1w":
        daysAgo = 7;
        break;
      case "1m":
        daysAgo = 30;
        break;
      case "1y":
        daysAgo = 365;
        break;
    }
    const publishedAfter = new Date(now);
    publishedAfter.setDate(publishedAfter.getDate() - daysAgo);
    params.set("publishedAfter", publishedAfter.toISOString());
  }

  // 영상 길이 필터
  if (filters.videoLength) {
    let duration = "any";
    switch (filters.videoLength) {
      case "shorts":
        duration = "short";
        break;
      case "lt4":
        duration = "short";
        break;
      case "lt20":
        duration = "medium";
        break;
      case "gte20":
        duration = "long";
        break;
    }
    params.set("videoDuration", duration);
  }

  return params;
}

// ISO 8601 duration을 초로 변환 (예: "PT4M13S" -> 253)
function parseDuration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;

  const hours = parseInt(match[1] || "0", 10);
  const minutes = parseInt(match[2] || "0", 10);
  const seconds = parseInt(match[3] || "0", 10);

  return hours * 3600 + minutes * 60 + seconds;
}

// 채널 정보 가져오기 - 배치 병렬처리
async function getChannelSubscribers(
  channelIds: string[],
  apiKey: string
): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  if (channelIds.length === 0) return map;

  const batchSize = 50;
  const batches: string[][] = [];
  for (let i = 0; i < channelIds.length; i += batchSize) {
    batches.push(channelIds.slice(i, i + batchSize));
  }

  const fetchBatch = async (ids: string[]) => {
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${ids.join(
        ","
      )}&key=${apiKey}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.items ?? []) as Array<{
      id: string;
      statistics?: { subscriberCount?: string };
    }>;
  };

  const results = await Promise.all(batches.map(fetchBatch));

  for (const items of results) {
    for (const ch of items) {
      const subs = parseInt(ch.statistics?.subscriberCount ?? "0", 10);
      map.set(ch.id, subs);
    }
  }

  return map;
}


// 검색 API 호출
async function searchVideos(
  q: string,
  filters: Filters,
  apiKey: string,
  pageToken?: string
): Promise<{ items: YouTubeSearchResponse["items"]; nextPageToken?: string }> {
  const params = buildSearchParams(q, filters, apiKey, pageToken);
  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${params.toString()}`
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || "YouTube API 호출 실패");
  }

  const data: YouTubeSearchResponse = await response.json();
  return {
    items: data.items,
    nextPageToken: data.nextPageToken,
  };
}

// 비디오 상세 정보 가져오기
async function getVideoDetails(
  videoIds: string[],
  apiKey: string
): Promise<YouTubeVideoResponse["items"]> {
  if (videoIds.length === 0) return [];

  const ids = videoIds.join(",");
  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails,status&id=${ids}&key=${apiKey}`
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || "비디오 정보 가져오기 실패");
  }

  const data: YouTubeVideoResponse = await response.json();
  return data.items ?? [];
}

// 한국 인기 영상 가져오기 (mostPopular)
export async function getMostPopularVideos(
  apiKey: string,
  maxResults: number = 50
): Promise<{ data: VideoRow[] }> {
  try {
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?` +
      new URLSearchParams({
        part: "snippet,statistics,contentDetails,status",
        chart: "mostPopular",
        regionCode: "KR",
        maxResults: String(maxResults),
        key: apiKey,
      })
    );

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error?.message || "인기 영상 가져오기 실패");
    }

    const data: YouTubeVideoResponse = await res.json();
    const items = data.items ?? [];

    if (items.length === 0) {
      return { data: [] };
    }

    // 채널 ID 목록 수집
    const channelIds = Array.from(
      new Set(
        items
          .map((item) => item.snippet.channelId)
          .filter((id): id is string => !!id)
      )
    );

    // 채널 정보 가져오기 (구독자 수)
    const channelMap = await getChannelSubscribers(channelIds, apiKey);

    // 최고 해상도 썸네일 URL 가져오기 (우선순위: maxres > standard > high > medium > default)
    const getBestThumbnail = (videoId: string, thumbnails?: YouTubeVideoResponse["items"][0]["snippet"]["thumbnails"]): string => {
      if (thumbnails?.maxres?.url) return thumbnails.maxres.url;
      if (thumbnails?.standard?.url) return thumbnails.standard.url;
      if (thumbnails?.high?.url) return thumbnails.high.url;
      if (thumbnails?.medium?.url) return thumbnails.medium.url;
      if (thumbnails?.default?.url) return thumbnails.default.url;
      return `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
    };

    // VideoRow로 변환
    const rows: VideoRow[] = items.map((item, index) => {
      const publishedAt = item.snippet.publishedAt.split("T")[0];
      const durationSec = parseDuration(item.contentDetails.duration);
      const channelId = item.snippet.channelId || "";

      return {
        id: item.id,
        no: index + 1,
        thumbnailUrl: getBestThumbnail(item.id, item.snippet.thumbnails),
        title: item.snippet.title,
        channelId: channelId,
        channelName: item.snippet.channelTitle,
        views: parseInt(item.statistics.viewCount || "0", 10),
        subscribers: channelMap.get(channelId) || 0,
        publishedAt,
        durationSec,
        likes: parseInt(item.statistics.likeCount || "0", 10),
        comments: parseInt(item.statistics.commentCount || "0", 10),
        license: item.status?.license,
      };
    });

    return { data: rows };
  } catch (error) {
    console.error("YouTube API 오류:", error);
    throw error;
  }
}

// YouTube API 응답을 VideoRow로 변환
export async function searchYouTubeVideos(
  q: string,
  filters: Filters,
  apiKey: string,
  pageToken?: string
): Promise<{ data: VideoRow[]; nextPageToken?: string }> {
  try {
    // 1. 검색 API로 비디오 정보 가져오기
    const { items: searchResults, nextPageToken } = await searchVideos(
      q,
      filters,
      apiKey,
      pageToken
    );

    if (searchResults.length === 0) {
      return { data: [], nextPageToken };
    }

    const videoIds = searchResults.map((item) => item.id.videoId);

    // 2. 검색 결과를 매핑
    const searchMap = new Map(
      searchResults.map((item) => [item.id.videoId, item])
    );

    // 3. 채널 ID 목록 수집 (구독자 수를 위해)
    const channelIds = Array.from(
      new Set(
        searchResults
          .map((item) => item.snippet.channelId)
          .filter((id): id is string => !!id)
      )
    );

    // 4. 비디오 상세 정보와 채널 정보를 병렬로 가져오기
    const [videoDetails, channelMap] = await Promise.all([
      getVideoDetails(videoIds, apiKey),
      getChannelSubscribers(channelIds, apiKey),
    ]);

    // 최고 해상도 썸네일 URL 가져오기 (우선순위: maxres > standard > high > medium > default)
    const getBestThumbnail = (
      videoId: string,
      searchThumbnails?: YouTubeSearchResponse["items"][0]["snippet"]["thumbnails"],
      videoThumbnails?: YouTubeVideoResponse["items"][0]["snippet"]["thumbnails"]
    ): string => {
      // 검색 결과의 썸네일 우선 사용 (더 많은 옵션 제공)
      const search = searchThumbnails;
      if (search?.maxres?.url) return search.maxres.url;
      if (search?.standard?.url) return search.standard.url;
      if (search?.high?.url) return search.high.url;
      if (search?.medium?.url) return search.medium.url;
      if (search?.default?.url) return search.default.url;
      
      // 비디오 상세 정보의 썸네일 사용
      const video = videoThumbnails;
      if (video?.maxres?.url) return video.maxres.url;
      if (video?.standard?.url) return video.standard.url;
      if (video?.high?.url) return video.high.url;
      if (video?.medium?.url) return video.medium.url;
      if (video?.default?.url) return video.default.url;
      
      // 기본값: maxresdefault 시도 (없으면 자동으로 낮은 해상도로 fallback)
      return `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
    };

    // 6. VideoRow로 변환
    const rows: VideoRow[] = videoDetails.map((video, index) => {
      const searchItem = searchMap.get(video.id);
      const channelId = searchItem?.snippet.channelId || "";
      const publishedAt = video.snippet.publishedAt.split("T")[0]; // "2026-01-01T00:00:00Z" -> "2026-01-01"
      const durationSec = parseDuration(video.contentDetails.duration);

      return {
        id: video.id,
        no: index + 1,
        thumbnailUrl: getBestThumbnail(
          video.id,
          searchItem?.snippet.thumbnails,
          video.snippet.thumbnails
        ),
        title: video.snippet.title,
        channelId: channelId,
        channelName: video.snippet.channelTitle,
        views: parseInt(video.statistics.viewCount || "0", 10),
        subscribers: channelMap.get(channelId) || 0,
        publishedAt,
        durationSec,
        likes: parseInt(video.statistics.likeCount || "0", 10),
        comments: parseInt(video.statistics.commentCount || "0", 10),
        license: video.status?.license,
      };
    });

    // 7. 클라이언트 측 필터 적용 (views, subs)
    let filtered = rows;
    if (filters.views) {
      filtered = filtered.filter((row) => {
        switch (filters.views) {
          case "gte1k":
            return row.views >= 1000;
          case "gte10k":
            return row.views >= 10000;
          case "gte100k":
            return row.views >= 100000;
          default:
            return true;
        }
      });
    }

    if (filters.subs) {
      filtered = filtered.filter((row) => {
        switch (filters.subs) {
          case "lt10k":
            return row.subscribers < 10000;
          case "lt100k":
            return row.subscribers < 100000;
          case "gte100k":
            return row.subscribers >= 100000;
          default:
            return true;
        }
      });
    }

    // 필터링 후 번호 재정렬
    filtered = filtered.map((row, index) => ({
      ...row,
      no: index + 1,
    }));

    return {
      data: filtered,
      nextPageToken,
    };
  } catch (error) {
    console.error("YouTube API 오류:", error);
    throw error;
  }
}

// 채널 검색용 YouTube API 응답 타입
type YouTubeChannelSearchResponse = {
  items: Array<{
    id: { channelId: string };
    snippet: {
      title: string;
      channelId: string;
      publishedAt: string;
      thumbnails: {
        default: { url: string };
        medium: { url: string };
      };
    };
  }>;
  nextPageToken?: string;
};

type YouTubeChannelResponse = {
  items: Array<{
    id: string;
    snippet: {
      title: string;
      description?: string;
      publishedAt: string;
      country?: string; // ISO 3166-1 alpha-2 (e.g. "KR")
      thumbnails: {
        default: { url: string };
        medium: { url: string };
      };
    };
    statistics: {
      subscriberCount: string;
      viewCount: string;
      videoCount: string;
    };
  }>;
};

// 채널 검색 API 호출
async function searchChannels(
  q: string,
  apiKey: string,
  pageToken?: string
): Promise<{ items: YouTubeChannelSearchResponse["items"]; nextPageToken?: string }> {
  const params = new URLSearchParams({
    part: "snippet",
    q: q,
    type: "channel",
    key: apiKey,
    maxResults: "50",
    order: "relevance",
  });

  if (pageToken) {
    params.set("pageToken", pageToken);
  }

  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${params.toString()}`
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || "YouTube API 호출 실패");
  }

  const data: YouTubeChannelSearchResponse = await response.json();
  return {
    items: data.items,
    nextPageToken: data.nextPageToken,
  };
}

// 채널 상세 정보 가져오기 (channels.list 배치 병렬 호출)
async function getChannelDetails(
  channelIds: string[],
  apiKey: string
): Promise<YouTubeChannelResponse["items"]> {
  if (channelIds.length === 0) return [];

  const batchSize = 50;
  const batches: string[][] = [];
  for (let i = 0; i < channelIds.length; i += batchSize) {
    batches.push(channelIds.slice(i, i + batchSize));
  }

  const fetchBatch = async (ids: string[]) => {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${ids.join(",")}&key=${apiKey}`
    );
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || "채널 정보 가져오기 실패");
    }
    const data: YouTubeChannelResponse = await response.json();
    return data.items;
  };

  const results = await Promise.all(batches.map((batch) => fetchBatch(batch)));
  return results.flat();
}

// 채널 ID로 상세 정보 1건 조회 (channels.list)
export async function getChannelById(
  channelId: string,
  apiKey: string
): Promise<YouTubeChannelResponse["items"][0] | null> {
  if (!channelId?.trim()) return null;
  const items = await getChannelDetails([channelId.trim()], apiKey);
  return items[0] ?? null;
}

// YouTube API 응답을 ChannelRow로 변환
export async function searchYouTubeChannels(
  q: string,
  filters: ChannelFilters,
  apiKey: string,
  pageToken?: string
): Promise<{ data: ChannelRow[]; nextPageToken?: string }> {
  try {
    // 1. 검색 API로 채널 정보 가져오기
    const { items: searchResults, nextPageToken } = await searchChannels(
      q,
      apiKey,
      pageToken
    );

    if (searchResults.length === 0) {
      return { data: [], nextPageToken };
    }

    const channelIds = searchResults.map((item) => item.id.channelId);

    // 2. 채널 상세 정보 가져오기 (구독자, 조회수, 영상 수 등)
    const channelDetails = await getChannelDetails(channelIds, apiKey);

    // 3. 검색 결과를 매핑
    const searchMap = new Map(
      searchResults.map((item) => [item.id.channelId, item])
    );

    // 4. ChannelRow로 변환
    const rows: ChannelRow[] = channelDetails.map((channel, index) => {
      const searchItem = searchMap.get(channel.id);
      const subscribers = parseInt(channel.statistics.subscriberCount || "0", 10);
      const totalViews = parseInt(channel.statistics.viewCount || "0", 10);
      const totalVideos = parseInt(channel.statistics.videoCount || "0", 10);
      // 채널 전체 평균 조회수 ÷ 구독자 수 (비율, 0~1)
      const avgViewsAll = totalVideos > 0 ? totalViews / totalVideos : 0;
      const viewsPerSubscriber =
        subscribers > 0 ? avgViewsAll / subscribers : 0;
      const channelCreationDate = channel.snippet.publishedAt.split("T")[0]; // "2026-01-01T00:00:00Z" -> "2026-01-01"

      return {
        id: channel.id,
        no: index + 1,
        profileImageUrl:
          searchItem?.snippet.thumbnails.default.url ||
          channel.snippet.thumbnails.default.url ||
          "",
        channelName: channel.snippet.title,
        ChannelCreationDate: channelCreationDate,
        Subscribers: subscribers,
        TotalViews: totalViews,
        TotalVideos: totalVideos,
        ViewsperSubscriber: viewsPerSubscriber,
      };
    });

    // 5. 클라이언트 측 필터 적용 (subs)
    let filtered = rows;
    if (filters.subs) {
      filtered = filtered.filter((row) => {
        switch (filters.subs) {
          case "lt1k":
            return row.Subscribers < 1000;
          case "1k-10k":
            return row.Subscribers >= 1000 && row.Subscribers < 10000;
          case "10k-100k":
            return row.Subscribers >= 10000 && row.Subscribers < 100000;
          case "100k-1m":
            return row.Subscribers >= 100000 && row.Subscribers < 1000000;
          case "gte1m":
            return row.Subscribers >= 1000000;
          default:
            return true;
        }
      });
    }

    // 필터링 후 번호 재정렬
    filtered = filtered.map((row, index) => ({
      ...row,
      no: index + 1,
    }));

    return {
      data: filtered,
      nextPageToken,
    };
  } catch (error) {
    console.error("YouTube API 오류:", error);
    throw error;
  }
}

// --- 채널 상세 페이지용: 최근 업로드 / 영상 통계 ---

export type Video = {
  id: string;
  title: string;
  thumbnailUrl: string;
  publishedAt: string; // "YYYY-MM-DD"
  views: number;
  likes: number;
  durationSec: number;
  isShorts: boolean;
};

export type ChannelVideosResponse = {
  recentUploadDate?: string; // "YYYY-MM-DD"
  uploadsLast30Days?: number | null;
  avgViewsRecent10?: number;
  /** 최근 영상에서 가장 많이 나온 categoryId (채널 카테고리 대용) */
  topCategoryId?: string;
  /** topCategoryId에 해당하는 카테고리 이름 (videoCategories.list) */
  topCategoryTitle?: string;
  recentVideos: Video[];
  topVideos: Video[];
};

type YouTubeChannelContentDetailsResponse = {
  items: Array<{
    id: string;
    contentDetails: {
      relatedPlaylists: { uploads: string };
    };
  }>;
};

type YouTubePlaylistItemsResponse = {
  items: Array<{
    snippet: {
      publishedAt: string;
      title: string;
      thumbnails: { medium?: { url: string }; default: { url: string } };
      resourceId?: { videoId: string };
    };
    contentDetails?: { videoId: string };
  }>;
  nextPageToken?: string;
};

/** 채널의 업로드 재생목록 ID 조회 (channels.list part=contentDetails) */
async function getChannelUploadsPlaylistId(
  channelId: string,
  apiKey: string
): Promise<string | null> {
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${encodeURIComponent(channelId)}&key=${apiKey}`
  );
  if (!res.ok) return null;
  const data: YouTubeChannelContentDetailsResponse = await res.json();
  const uploads = data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  return uploads ?? null;
}

/** videoCategories.list → categoryId로 카테고리 제목 조회 */
async function getVideoCategoryTitle(
  categoryId: string,
  apiKey: string
): Promise<string | null> {
  if (!categoryId) return null;
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/videoCategories?part=snippet&id=${encodeURIComponent(categoryId)}&key=${apiKey}`
  );
  if (!res.ok) return null;
  const data = (await res.json()) as {
    items?: Array<{ snippet?: { title?: string } }>;
  };
  const title = data.items?.[0]?.snippet?.title;
  return title ?? null;
}

/** 재생목록의 영상 목록 (playlistItems.list, 최신순) */
async function getPlaylistItems(
  playlistId: string,
  apiKey: string,
  maxResults: number = 50,
  pageToken?: string
): Promise<{ items: YouTubePlaylistItemsResponse["items"]; nextPageToken?: string }> {
  const params = new URLSearchParams({
    part: "snippet,contentDetails",
    playlistId,
    key: apiKey,
    maxResults: String(Math.min(50, maxResults)),
  });
  if (pageToken) params.set("pageToken", pageToken);
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/playlistItems?${params.toString()}`
  );
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message ?? "재생목록 조회 실패");
  }
  const data: YouTubePlaylistItemsResponse = await res.json();
  return { items: data.items ?? [], nextPageToken: data.nextPageToken };
}

/** 채널 최근 영상 통계: 최근 업로드일, 30일 업로드 수, 최근 10개 평균 조회수, 최근 영상 목록, 인기 Top 10 */
export async function getChannelVideosStats(
  channelId: string,
  apiKey: string
): Promise<ChannelVideosResponse> {
  const empty: ChannelVideosResponse = {
    recentVideos: [],
    topVideos: [],
  };

  const playlistId = await getChannelUploadsPlaylistId(channelId, apiKey);
  if (!playlistId) return empty;

  const { items: playlistItems } = await getPlaylistItems(
    playlistId,
    apiKey,
    50
  );
  if (playlistItems.length === 0) return empty;

  const videoIds = playlistItems
    .map((i) => i.contentDetails?.videoId ?? i.snippet?.resourceId?.videoId)
    .filter((id): id is string => !!id);
  if (videoIds.length === 0) return empty;

  const detailsList = await getVideoDetails(videoIds, apiKey);
  const detailMap = new Map(detailsList.map((d) => [d.id, d]));

  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

  const videos: Video[] = playlistItems
    .map((item) => {
      const videoId =
        item.contentDetails?.videoId ?? item.snippet?.resourceId?.videoId;
      if (!videoId) return null;
      const detail = detailMap.get(videoId);
      const snippet = item.snippet;
      if (!detail) return null;
      const publishedAt = detail.snippet?.publishedAt?.split("T")[0] ?? "";
      const durationSec = parseDuration(
        detail.contentDetails?.duration ?? "PT0S"
      );
      return {
        id: videoId,
        title: detail.snippet?.title ?? "",
        thumbnailUrl:
          snippet.thumbnails?.medium?.url ??
          `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
        publishedAt,
        views: parseInt(detail.statistics?.viewCount ?? "0", 10),
        likes: parseInt(detail.statistics?.likeCount ?? "0", 10),
        durationSec,
        isShorts: durationSec > 0 && durationSec <= 60,
      };
    })
    .filter((v): v is Video => v != null);

  const recentUploadDate =
    videos.length > 0 ? videos[0].publishedAt : undefined;
  const uploadsLast30Days = videos.filter((v) => {
    const t = new Date(v.publishedAt).getTime();
    return t >= thirtyDaysAgo;
  }).length;
  const recent10 = videos.slice(0, 10);
  const avgViewsRecent10 =
    recent10.length > 0
      ? Math.round(
          recent10.reduce((sum, v) => sum + v.views, 0) / recent10.length
        )
      : undefined;

  const sortedByViews = [...videos].sort((a, b) => b.views - a.views);
  const topVideos = sortedByViews.slice(0, 10);
  const recentVideos = videos.slice(0, 6);

  // 최근 영상들의 categoryId 중 가장 많이 나온 것을 채널 카테고리로 사용
  const categoryIdCounts = new Map<string, number>();
  for (const d of detailsList) {
    const cid = d.snippet?.categoryId;
    if (cid) {
      categoryIdCounts.set(cid, (categoryIdCounts.get(cid) ?? 0) + 1);
    }
  }
  let topCategoryId: string | undefined;
  let maxCount = 0;
  for (const [cid, count] of categoryIdCounts) {
    if (count > maxCount) {
      maxCount = count;
      topCategoryId = cid;
    }
  }
  const topCategoryTitle =
    topCategoryId != null
      ? await getVideoCategoryTitle(topCategoryId, apiKey)
      : null;

  return {
    recentUploadDate,
    uploadsLast30Days: uploadsLast30Days ?? null,
    avgViewsRecent10,
    topCategoryId,
    topCategoryTitle: topCategoryTitle ?? undefined,
    recentVideos,
    topVideos,
  };
}
