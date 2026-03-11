import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

/**
 * GET /api/membership/subscription
 * - 현재 사용자의 구독 정보 조회
 * - subscription status와 plan 정보 반환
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

  // 2) subscriptions 조회 (plan 정보 포함)
  const { data: subscription, error: subErr } = await supabaseAdmin
    .from("subscriptions")
    .select("status, plan_id, current_period_end")
    .eq("user_id", userId)
    .maybeSingle();

  if (subErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: subErr.message }, { status: 500 });
  }

  // 3) 구독이 있으면 plan 정보도 가져오기 (items 테이블)
  let planName = null;
  if (subscription?.plan_id) {
    const { data: plan, error: planErr } = await supabaseAdmin
      .from("items")
      .select("name")
      .eq("id", subscription.plan_id)
      .maybeSingle();

    if (!planErr && plan) {
      planName = plan.name;
    }
  }

  // 4) trial_used 조회 (무료체험 버튼 노출 조건용, 컬럼 없으면 undefined)
  let trialUsed: boolean | undefined = undefined;
  const { data: userRow, error: userErr } = await supabaseAdmin
    .from("users")
    .select("trial_used")
    .eq("id", userId)
    .maybeSingle();
  if (!userErr && userRow) {
    trialUsed = userRow.trial_used === true;
  }

  return NextResponse.json({
    status: subscription?.status ?? null, // active | trialing | canceled | null
    plan_name: planName,
    plan_id: subscription?.plan_id ?? null,
    current_period_end: subscription?.current_period_end ?? null,
    ...(trialUsed !== undefined && { trial_used: trialUsed }),
  });
}
