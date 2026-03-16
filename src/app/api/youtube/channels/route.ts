import { NextRequest, NextResponse } from "next/server";
import { searchYouTubeChannels } from "@/libs/api/youtube";
import { Filters } from "@/types/channels";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth-options";
import { supabaseAdmin } from "@/libs/supabase-admin";

// 중복 요청 방지: 같은 requestId로 5초 내 재요청 시 RPC 스킵 (카운트 2회 방지)
const seenRequestIds = new Map<string, { quota: { used: number; limit: number }; expires: number }>();
const DEDUP_TTL_MS = 5000;

function getCachedQuota(requestId: string) {
  const entry = seenRequestIds.get(requestId);
  if (!entry || Date.now() > entry.expires) return null;
  return entry.quota;
}

function setCachedQuota(requestId: string, quota: { used: number; limit: number }) {
  seenRequestIds.set(requestId, { quota, expires: Date.now() + DEDUP_TTL_MS });
  if (seenRequestIds.size > 1000) {
    const now = Date.now();
    for (const [k, v] of seenRequestIds) {
      if (v.expires < now) seenRequestIds.delete(k);
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { q, apiKey, filters, pageToken, requestId } = body as {
      q: string;
      apiKey?: string;
      filters: Filters;
      pageToken?: string;
      requestId?: string;
    };

    if (!q?.trim()) {
      return NextResponse.json(
        { error: "검색어를 입력해주세요.", code: "BAD_REQUEST" },
        { status: 400 }
      );
    }

    // 2) API 키 결정 (고객 apiKey → env fallback)
    const finalApiKey = apiKey?.trim() || process.env.YOUTUBE_API_KEY;
    const useEnvKey = !apiKey?.trim();

    // 1) 로그인 체크: 자체 API 키 사용 시에만 필요 (기본 API 키 사용 시는 로그인 불필요)
    const session = await getServerSession(authOptions);
    const userId = (session as { userId?: string })?.userId;

    if (!useEnvKey && !userId) {
      return NextResponse.json(
        { error: "로그인이 필요합니다.", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }

    // 3) 쿼터 체크: env 키 사용 시 스킵 (하루 사용량 제한 없음)
    let quotaData: { ok?: boolean; used?: number; limit?: number; code?: string } | null = null;

    if (!useEnvKey) {
      if (requestId) {
        const cached = getCachedQuota(requestId);
        if (cached) {
          quotaData = { ok: true, used: cached.used, limit: cached.limit };
        }
      }

      if (!quotaData) {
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

        quotaData = quota as { ok?: boolean; used?: number; limit?: number; code?: string } | null;
        if (requestId && quotaData?.ok) {
          setCachedQuota(requestId, { used: quotaData.used ?? 0, limit: quotaData.limit ?? 2 });
        }
      }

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
    }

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
      quota: quotaData ? { used: quotaData.used, limit: quotaData.limit } : undefined, // env 키 사용 시 미표시
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "검색 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

