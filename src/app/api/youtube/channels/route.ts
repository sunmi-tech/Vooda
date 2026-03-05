import { NextRequest, NextResponse } from "next/server";
import { searchYouTubeChannels } from "@/libs/api/youtube";
import { Filters } from "@/types/channels";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth-options";
import { supabaseAdmin } from "@/libs/supabase-admin";

export async function POST(request: NextRequest) {
  try {
    // 1) 로그인 체크 (누가 사용했는지 알아야 일2회 제한 가능)
    const session = await getServerSession(authOptions);
    const userId = (session as { userId?: string })?.userId;

    if (!userId) {
      return NextResponse.json(
        { error: "로그인이 필요합니다.", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { q, apiKey, filters, pageToken } = body as {
      q: string;
      apiKey?: string;
      filters: Filters;
      pageToken?: string;
    };

    if (!q?.trim()) {
      return NextResponse.json(
        { error: "검색어를 입력해주세요.", code: "BAD_REQUEST" },
        { status: 400 }
      );
    }

    // 2) 쿼터 체크 (여기서 걸리면 유튜브 호출 안 함)
    const { data: quota, error: quotaError } = await supabaseAdmin.rpc(
      "consume_search_quota",
      { p_user_id: userId, p_feature: "channel" }
    );

    if (quotaError) {
      return NextResponse.json(
        {
          error: "쿼터 확인 실패",
          code: "QUOTA_ERROR",
          detail: quotaError.message,
        },
        { status: 500 }
      );
    }

    const quotaData = quota as { ok?: boolean; used?: number; limit?: number; code?: string } | null;
    if (!quotaData?.ok) {
      if (quotaData?.code === "LIMIT_EXCEEDED") {
        return NextResponse.json(
          {
            error: "오늘 무료 검색 횟수를 모두 사용했어요.",
            code: "LIMIT_EXCEEDED",
          },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: "쿼터 사용 불가", code: "QUOTA_DENIED" },
        { status: 403 }
      );
    }

    // 3) 고객이 넣은 apiKey 사용 (혹은 env fallback)
    const finalApiKey = apiKey?.trim() || process.env.YOUTUBE_API_KEY;

    if (!finalApiKey) {
      return NextResponse.json(
        { error: "API 키가 필요합니다.", code: "MISSING_API_KEY" },
        { status: 400 }
      );
    }

    // 4) 실제 유튜브 채널 검색
    const result = await searchYouTubeChannels(q, filters, finalApiKey, pageToken);

    return NextResponse.json({
      data: result.data,
      nextPageToken: result.nextPageToken,
      quota: { used: quotaData.used, limit: quotaData.limit }, // UI 표시용
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "검색 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

