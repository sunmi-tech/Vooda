import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

/**
 * GET /api/membership/payment-status?payment_id=pay_...
 * - 결제 상태 조회 API (프론트 폴링용)
 * - payments.status와 subscriptions.status를 반환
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

  // 2) payment_id 파라미터 검증
  const { searchParams } = new URL(req.url);
  const payment_id = searchParams.get("payment_id");

  if (!payment_id || typeof payment_id !== "string" || payment_id.trim().length === 0) {
    return NextResponse.json({ error: "BAD_REQUEST", detail: "payment_id is required" }, { status: 400 });
  }

  // 3) payments 조회 (자신의 결제만 조회 가능)
  const { data: payment, error: paymentErr } = await supabaseAdmin
    .from("payments")
    .select("payment_id, status, item_id, user_id")
    .eq("payment_id", payment_id)
    .eq("user_id", userId)
    .maybeSingle();

  if (paymentErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: paymentErr.message }, { status: 500 });
  }

  if (!payment) {
    return NextResponse.json({ error: "PAYMENT_NOT_FOUND" }, { status: 404 });
  }

  // 4) subscriptions 조회 (해당 결제와 연관된 구독)
  const { data: subscription, error: subErr } = await supabaseAdmin
    .from("subscriptions")
    .select("status, plan_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (subErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: subErr.message }, { status: 500 });
  }

  return NextResponse.json({
    payment_status: payment.status, // pending | paid | failed
    subscription_status: subscription?.status ?? null, // active | null
    plan_id: payment.item_id,
  });
}
