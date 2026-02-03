import { NextRequest, NextResponse } from "next/server";
import { getChannelVideosStats } from "@/libs/api/youtube";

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

    const data = await getChannelVideosStats(channelId.trim(), apiKey);
    return NextResponse.json(data);
  } catch (error) {
    console.error("[channels/[id]/videos]", error);
    const message =
      error instanceof Error
        ? error.message
        : "채널 영상 정보를 불러오는 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
