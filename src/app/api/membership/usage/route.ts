import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

/**
 * GET /api/membership/usage
 * - 현재 사용자의 일일 사용량 조회
 * - usage_daily 테이블에서 오늘 사용량 조회
 */
export async function GET(req: Request) {
  // 1) 인증(NextAuth)
  const token = await getToken({
    req: req as Parameters<typeof getToken>[0]["req"],
    secret: process.env.NEXTAUTH_SECRET,
  });
  const userId = (token as { userId?: string } | null)?.userId;

  if (!userId || typeof userId !== "string") {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  // 2) 오늘 날짜 (UTC 기준)
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0]; // YYYY-MM-DD

  // 3) usage_daily 테이블에서 오늘 사용량 조회
  const { data: usageData, error: usageErr } = await supabaseAdmin
    .from("usage_daily")
    .select("video_search_count, channel_search_count, date")
    .eq("user_id", userId)
    .eq("date", todayStr)
    .maybeSingle();

  if (usageErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: usageErr.message }, { status: 500 });
  }

  // 4) feature별로 그룹화 (사용량이 0이어도 항상 표시)
  const usageByFeature: Record<string, { used: number; limit: number }> = {};
  
  // video 사용량 (항상 표시)
  usageByFeature["video"] = {
    used: usageData?.video_search_count ?? 0,
    limit: 2, // 기본 제한 (플랜에 따라 다를 수 있음)
  };
  
  // channel 사용량 (항상 표시)
  usageByFeature["channel"] = {
    used: usageData?.channel_search_count ?? 0,
    limit: 2, // 기본 제한 (플랜에 따라 다를 수 있음)
  };

  return NextResponse.json({
    usage: usageByFeature,
  });
}
