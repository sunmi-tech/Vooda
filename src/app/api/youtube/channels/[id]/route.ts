import { NextRequest, NextResponse } from "next/server";
import { getChannelById } from "@/libs/api/youtube";

export type ChannelDetailResponse = {
  id: string;
  channelName: string;
  profileImageUrl: string;
  description: string;
  ChannelCreationDate: string;
  Subscribers: number;
  TotalViews: number;
  TotalVideos: number;
  ViewsperSubscriber: number;
  /** 채널 국가 (channels.list snippet.country, e.g. "KR") */
  country?: string;
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: channelId } = await params;
    const apiKey =
      request.nextUrl.searchParams.get("apiKey")?.trim() ||
      process.env.YOUTUBE_API_KEY;

    if (!channelId?.trim()) {
      return NextResponse.json(
        { error: "채널 ID가 필요합니다." },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: "API 키가 필요합니다." },
        { status: 400 }
      );
    }

    const channel = await getChannelById(channelId, apiKey);

    if (!channel) {
      return NextResponse.json(
        { error: "채널을 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    const subscribers = parseInt(
      channel.statistics.subscriberCount || "0",
      10
    );
    const totalViews = parseInt(channel.statistics.viewCount || "0", 10);
    const totalVideos = parseInt(channel.statistics.videoCount || "0", 10);
    // 채널 전체 평균 조회수 ÷ 구독자 수 (비율, 0~1)
    const avgViewsAll = totalVideos > 0 ? totalViews / totalVideos : 0;
    const viewsPerSubscriber =
      subscribers > 0 ? avgViewsAll / subscribers : 0;
    const channelCreationDate = channel.snippet.publishedAt.split("T")[0];

    const data: ChannelDetailResponse = {
      id: channel.id,
      channelName: channel.snippet.title,
      profileImageUrl:
        channel.snippet.thumbnails?.medium?.url ||
        channel.snippet.thumbnails?.default?.url ||
        "",
      description: channel.snippet.description ?? "",
      ChannelCreationDate: channelCreationDate,
      Subscribers: subscribers,
      TotalViews: totalViews,
      TotalVideos: totalVideos,
      ViewsperSubscriber: viewsPerSubscriber,
      country: channel.snippet.country,
    };

    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "채널 정보를 불러오는 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
