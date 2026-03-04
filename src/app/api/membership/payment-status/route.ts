import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

/**
 * GET /api/membership/payment-status?payment_id=pay_...
 * - 결제 상태 조회 API (프론트 폴링용)
 * - DB의 payments.status, subscriptions.status 반환
 * - DB 업데이트는 웹훅(권장) 또는 payment/complete(PG API 재검증)에서 수행
 */
export async function GET(req: Request) {
  const token = await getToken({
    req: req as Parameters<typeof getToken>[0]["req"],
    secret: process.env.NEXTAUTH_SECRET,
  });
  const userId = (token as { userId?: string } | null)?.userId;

  if (!userId || typeof userId !== "string") {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const payment_id = searchParams.get("payment_id");

  if (!payment_id || typeof payment_id !== "string" || payment_id.trim().length === 0) {
    return NextResponse.json({ error: "BAD_REQUEST", detail: "payment_id is required" }, { status: 400 });
  }

  const { data: payment, error: paymentErr } = await supabaseAdmin
    .from("payments")
    .select("payment_id, status, item_id, user_id, amount_expected, currency")
    .eq("payment_id", payment_id)
    .eq("user_id", userId)
    .maybeSingle();

  if (paymentErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: paymentErr.message }, { status: 500 });
  }

  if (!payment) {
    return NextResponse.json({ error: "PAYMENT_NOT_FOUND" }, { status: 404 });
  }

  const { data: subscription, error: subErr } = await supabaseAdmin
    .from("subscriptions")
    .select("status, plan_id, next_billing_at, current_period_end")
    .eq("user_id", userId)
    .maybeSingle();

  if (subErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: subErr.message }, { status: 500 });
  }

  let plan_name: string | null = null;
  if (payment.item_id) {
    const { data: plan } = await supabaseAdmin
      .from("items")
      .select("name")
      .eq("id", payment.item_id)
      .maybeSingle();
    plan_name = plan?.name ?? null;
  }

  const { next_billing_at, current_period_end } = subscription ?? {};
  const nextPaymentAt = next_billing_at ?? current_period_end ?? null;

  return NextResponse.json({
    payment_status: payment.status?.toLowerCase() ?? payment.status,
    subscription_status: subscription?.status ?? null,
    plan_id: payment.item_id,
    plan_name,
    amount: (payment as { amount_expected?: number }).amount_expected ?? null,
    currency: (payment as { currency?: string }).currency ?? null,
    next_billing_at: nextPaymentAt,
  });
}
