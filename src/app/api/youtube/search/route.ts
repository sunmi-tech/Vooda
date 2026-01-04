import { NextRequest, NextResponse } from "next/server";
import { searchYouTubeVideos } from "@/libs/api/youtube";
import { Filters } from "@/types/videosType";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { q, apiKey, filters } = body as {
      q: string;
      apiKey: string;
      filters: Filters;
    };

    if (!q?.trim() || !apiKey?.trim()) {
      return NextResponse.json(
        { error: "검색어와 API 키를 입력해주세요." },
        { status: 400 }
      );
    }

    const results = await searchYouTubeVideos(q, filters, apiKey);

    return NextResponse.json({ data: results });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "검색 중 오류가 발생했습니다.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
