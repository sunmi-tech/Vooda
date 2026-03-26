import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";
import { revokePortoneScheduleWithFallback } from "@/libs/portone-schedules";

/**
 * POST /api/membership/subscription/cancel
 * - 현재 사용자의 구독 취소
 * 
 * 무료체험 중: 즉시 취소 (첫 결제 스케줄 취소, 환불 없음)
 * 활성 구독: 다음 결제일부터 예약결제 취소 (현재 기간은 유지, 환불 없음)
 *   - cancel_at_period_end = true 설정
 *   - 다음 결제 스케줄 취소
 *   - 현재 기간 종료 시 웹훅에서 자동으로 canceled로 변경
 */
export async function POST(req: Request) {
  // 1) 인증(NextAuth)
  const token = await getToken({
    req: req as Parameters<typeof getToken>[0]["req"],
    secret: process.env.NEXTAUTH_SECRET,
  });
  const userId = (token as { userId?: string } | null)?.userId;

  if (!userId || typeof userId !== "string") {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  // 2) 현재 활성 구독 조회 (active 또는 trialing 상태)
  const { data: subscription, error: subErr } = await supabaseAdmin
    .from("subscriptions")
    .select("id, status, portone_schedule_id, current_period_end, billing_method_id")
    .eq("user_id", userId)
    .in("status", ["active", "trialing"])
    .maybeSingle();

  if (subErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: subErr.message }, { status: 500 });
  }

  if (!subscription) {
    return NextResponse.json({ error: "NO_ACTIVE_SUBSCRIPTION", detail: "활성 구독이 없습니다" }, { status: 404 });
  }

  const now = new Date();
  const PORTONE_API_SECRET = process.env.PORTONE_API_SECRET;
  const PORTONE_STORE_ID = process.env.PORTONE_STORE_ID;

  let billingKey: string | undefined;
  if (subscription.billing_method_id) {
    const { data: bm } = await supabaseAdmin
      .from("billing_methods")
      .select("billing_key")
      .eq("id", subscription.billing_method_id)
      .maybeSingle();
    billingKey = bm?.billing_key ?? undefined;
  }

  // 3) 무료체험 중 취소 시 즉시 취소 (환불 없음, 첫 결제만 취소)
  if (subscription.status === "trialing") {
    await revokePortoneScheduleWithFallback(
      PORTONE_API_SECRET,
      PORTONE_STORE_ID,
      subscription.portone_schedule_id,
      billingKey,
    );

    // pending 상태인 결제 레코드도 취소 처리
    await supabaseAdmin
      .from("payments")
      .update({ status: "cancelled" })
      .eq("user_id", userId)
      .eq("status", "pending");

    // 즉시 구독 취소
    const { error: updateErr } = await supabaseAdmin
      .from("subscriptions")
      .update({
        status: "canceled",
        canceled_at: now.toISOString(),
        ended_at: now.toISOString(),
        updated_at: now.toISOString(),
        portone_schedule_id: null,
      })
      .eq("id", subscription.id)
      .in("status", ["active", "trialing"]);

    if (updateErr) {
      return NextResponse.json({ error: "DB_ERROR", detail: updateErr.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      message: "무료체험이 취소되었습니다. 첫 결제는 발생하지 않습니다.",
    });
  }

  // 4) 활성 구독 취소: 다음 결제일부터 예약결제 취소 (현재 기간은 유지)
  await revokePortoneScheduleWithFallback(
    PORTONE_API_SECRET,
    PORTONE_STORE_ID,
    subscription.portone_schedule_id,
    billingKey,
  );

  /** 예약된 다음 결제 건(pending)은 더 이상 청구되지 않으므로 취소로 표시 */
  await supabaseAdmin
    .from("payments")
    .update({ status: "cancelled" })
    .eq("user_id", userId)
    .eq("status", "pending");

  // cancel_at_period_end를 true로 설정 (다음 결제일까지는 active 유지)
  const { error: updateErr } = await supabaseAdmin
    .from("subscriptions")
    .update({
      cancel_at_period_end: true,
      canceled_at: now.toISOString(), // 취소 요청 시각 기록
      updated_at: now.toISOString(),
      portone_schedule_id: null, // 예약결제 스케줄 제거
    })
    .eq("id", subscription.id)
    .in("status", ["active", "trialing"]);

  if (updateErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: updateErr.message }, { status: 500 });
  }

  const periodEnd = subscription.current_period_end
    ? new Date(subscription.current_period_end).toLocaleDateString("ko-KR")
    : "다음 결제일";

  return NextResponse.json({
    ok: true,
    message: `구독이 취소되었습니다. ${periodEnd}까지는 서비스를 이용하실 수 있으며, 이후 자동으로 구독이 종료됩니다.`,
    cancel_at_period_end: true,
  });
}
