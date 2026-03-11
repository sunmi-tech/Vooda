import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

/**
 * POST /api/membership/subscription/cancel
 * - 현재 사용자의 구독 취소
 * - subscriptions 테이블의 status를 "canceled"로 변경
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
    .select("id, status, portone_schedule_id")
    .eq("user_id", userId)
    .in("status", ["active", "trialing"])
    .maybeSingle();

  if (subErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: subErr.message }, { status: 500 });
  }

  if (!subscription) {
    return NextResponse.json({ error: "NO_ACTIVE_SUBSCRIPTION", detail: "활성 구독이 없습니다" }, { status: 404 });
  }

  // 3) PortOne 스케줄 취소 (있는 경우)
  if (subscription.portone_schedule_id) {
    try {
      const PORTONE_API_SECRET = process.env.PORTONE_API_SECRET;
      if (PORTONE_API_SECRET) {
        await fetch(
          `https://api.portone.io/schedules/${encodeURIComponent(subscription.portone_schedule_id)}/cancel`,
          {
            method: "POST",
            headers: {
              Authorization: `PortOne ${PORTONE_API_SECRET}`,
              "Content-Type": "application/json",
            },
          }
        );
      }
    } catch (cancelErr) {
      console.warn("PortOne 스케줄 취소 실패 (무시하고 계속)", cancelErr);
    }
  }

  // 4) 무료체험 중 취소 시 pending 상태인 결제 레코드도 취소 처리
  if (subscription.status === "trialing") {
    await supabaseAdmin
      .from("payments")
      .update({ status: "cancelled" })
      .eq("user_id", userId)
      .eq("status", "pending");
  }

  // 5) 구독 취소 처리
  const now = new Date();
  const { error: updateErr } = await supabaseAdmin
    .from("subscriptions")
    .update({
      status: "canceled",
      canceled_at: now.toISOString(),
      updated_at: now.toISOString(),
      portone_schedule_id: null,
      // 무료체험 중 취소 시 ended_at도 설정
      ...(subscription.status === "trialing" && { ended_at: now.toISOString() }),
    })
    .eq("id", subscription.id)
    .in("status", ["active", "trialing"]);

  if (updateErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: updateErr.message }, { status: 500 });
  }

  const message = subscription.status === "trialing" 
    ? "무료체험이 취소되었습니다. 첫 결제는 발생하지 않습니다."
    : "구독이 취소되었습니다";

  return NextResponse.json({ ok: true, message });
}
