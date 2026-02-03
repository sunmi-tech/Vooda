import { NextRequest, NextResponse } from "next/server";
import { getMostPopularVideos } from "@/libs/api/youtube";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const maxResults = parseInt(searchParams.get("maxResults") || "50", 10);

    // .env의 YouTube_API_KEY 사용
    const apiKey = process.env.YOUTUBE_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "API 키가 필요합니다." },
        { status: 400 }
      );
    }

    const result = await getMostPopularVideos(apiKey, maxResults);

    return NextResponse.json({
      data: result.data,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "인기 영상 가져오기 중 오류가 발생했습니다.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
