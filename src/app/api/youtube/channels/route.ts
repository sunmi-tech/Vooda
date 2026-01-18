import { NextRequest, NextResponse } from "next/server";
import { searchYouTubeChannels } from "@/libs/api/youtube";
import { Filters } from "@/types/channels";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { q, apiKey, filters, pageToken } = body as {
      q: string;
      apiKey?: string;
      filters: Filters;
      pageToken?: string;
    };

    if (!q?.trim()) {
      return NextResponse.json(
        { error: "검색어를 입력해주세요." },
        { status: 400 }
      );
    }

    // apiKey가 제공되지 않으면 .env의 YouTube_API_KEY 사용
    const finalApiKey = apiKey?.trim() || process.env.YOUTUBE_API_KEY;

    if (!finalApiKey) {
      return NextResponse.json(
        { error: "API 키가 필요합니다." },
        { status: 400 }
      );
    }

    const result = await searchYouTubeChannels(q, filters, finalApiKey, pageToken);

    return NextResponse.json({
      data: result.data,
      nextPageToken: result.nextPageToken,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "검색 중 오류가 발생했습니다.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

