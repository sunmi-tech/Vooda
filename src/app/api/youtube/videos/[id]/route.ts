import { NextRequest, NextResponse } from "next/server";

// 비디오 상세 정보 가져오기 (내부 함수를 직접 사용)
async function getVideoDetails(
  videoIds: string[],
  apiKey: string
): Promise<Array<{
  id: string;
  statistics: {
    viewCount: string;
    likeCount: string;
    commentCount: string;
  };
  contentDetails: {
    duration: string;
  };
  status?: {
    license?: string; // "youtube" | "creativeCommon"
  };
  snippet: {
    title: string;
    description?: string;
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
}>> {
  if (videoIds.length === 0) return [];

  const ids = videoIds.join(",");
  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails,status&id=${ids}&key=${apiKey}`
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || "비디오 정보 가져오기 실패");
  }

  const data = await response.json();
  return data.items ?? [];
}

export type VideoDetailResponse = {
  id: string;
  title: string;
  description: string;
  channelId: string;
  channelName: string;
  thumbnailUrl: string;
  publishedAt: string; // "YYYY-MM-DD"
  views: number;
  likes: number;
  comments: number;
  durationSec: number;
  categoryId?: string;
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: videoId } = await params;
    const apiKey =
      request.nextUrl.searchParams.get("apiKey")?.trim() ||
      process.env.YOUTUBE_API_KEY;

    if (!videoId?.trim()) {
      return NextResponse.json(
        { error: "비디오 ID가 필요합니다." },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: "API 키가 필요합니다." },
        { status: 400 }
      );
    }

    const videoDetails = await getVideoDetails([videoId.trim()], apiKey);

    if (!videoDetails || videoDetails.length === 0) {
      return NextResponse.json(
        { error: "비디오를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    const video = videoDetails[0];
    const publishedAt = video.snippet.publishedAt.split("T")[0];

    // 최고 해상도 썸네일 URL 가져오기
    const thumbnails = video.snippet.thumbnails;
    const thumbnailUrl =
      thumbnails?.maxres?.url ||
      thumbnails?.standard?.url ||
      thumbnails?.high?.url ||
      thumbnails?.medium?.url ||
      thumbnails?.default?.url ||
      `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`;

    // ISO 8601 duration을 초로 변환
    const parseDuration = (duration: string): number => {
      const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
      if (!match) return 0;
      const hours = parseInt(match[1] || "0", 10);
      const minutes = parseInt(match[2] || "0", 10);
      const seconds = parseInt(match[3] || "0", 10);
      return hours * 3600 + minutes * 60 + seconds;
    };

    const data: VideoDetailResponse = {
      id: video.id,
      title: video.snippet.title,
      description: video.snippet.description || "",
      channelId: video.snippet.channelId || "",
      channelName: video.snippet.channelTitle,
      thumbnailUrl,
      publishedAt,
      views: parseInt(video.statistics.viewCount || "0", 10),
      likes: parseInt(video.statistics.likeCount || "0", 10),
      comments: parseInt(video.statistics.commentCount || "0", 10),
      durationSec: parseDuration(video.contentDetails.duration),
      categoryId: video.snippet.categoryId,
    };

    return NextResponse.json(data);
  } catch (error) {
    console.error("[videos/[id]]", error);
    const message =
      error instanceof Error
        ? error.message
        : "비디오 정보를 불러오는 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
