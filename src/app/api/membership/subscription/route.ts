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
    .select("status, plan_id, current_period_end, next_billing_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (subErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: subErr.message }, { status: 500 });
  }

  // 3) 구독이 있으면 plan 정보도 가져오기 (plans 테이블에서 조회)
  let planName = null;
  let itemId = null; // membership 페이지에서 매칭을 위한 items.id
  if (subscription?.plan_id) {
    // plans 테이블에서 플랜 이름 조회
    const { data: plan, error: planErr } = await supabaseAdmin
      .from("plans")
      .select("name")
      .eq("id", subscription.plan_id)
      .maybeSingle();

    if (!planErr && plan) {
      planName = plan.name;
    }

    // items 테이블에서 plan_id로 매칭되는 item 찾기 (membership 페이지에서 비교용)
    const { data: item } = await supabaseAdmin
      .from("items")
      .select("id")
      .eq("plan_id", subscription.plan_id)
      .maybeSingle();
    
    // plan_id로 찾지 못하면 id가 동일한지 확인
    if (!item) {
      const { data: itemById } = await supabaseAdmin
        .from("items")
        .select("id")
        .eq("id", subscription.plan_id)
        .maybeSingle();
      if (itemById) {
        itemId = itemById.id;
      }
    } else {
      itemId = item.id;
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
    plan_id: subscription?.plan_id ?? null, // plans 테이블의 id
    item_id: itemId, // items 테이블의 id (membership 페이지에서 비교용)
    current_period_end: subscription?.current_period_end ?? null,
    /** 다음 자동 결제 예정 시각 (없으면 클라이언트에서 current_period_end로 대체) */
    next_billing_at: subscription?.next_billing_at ?? null,
    ...(trialUsed !== undefined && { trial_used: trialUsed }),
  });
}
