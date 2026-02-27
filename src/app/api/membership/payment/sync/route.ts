import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

/**
 * GET /api/membership/payment/sync?payment_id=pay_xxx
 * - 결제 완료됐는데 웹훅으로 paid 반영 안 된 경우, 수동으로 paid로 동기화
 * - 로그인 사용자만 본인 결제건만 동기화 가능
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
  const paymentId = searchParams.get("payment_id");
  if (!paymentId) {
    return NextResponse.json({ error: "payment_id required" }, { status: 400 });
  }

  const { data: pay, error } = await supabaseAdmin
    .from("payments")
    .select("user_id, item_id, status")
    .eq("payment_id", paymentId)
    .single();

  if (error || !pay) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }
  if (pay.user_id !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (pay.status === "paid") {
    return NextResponse.json({ ok: true, message: "이미 paid 상태입니다" });
  }

  const now = new Date();
  const end = new Date(now);
  end.setMonth(end.getMonth() + 1);

  await supabaseAdmin
    .from("payments")
    .update({ status: "paid", paid_at: now.toISOString() })
    .eq("payment_id", paymentId);

  // billing_method_id 조회 (active 상태인 것)
  const { data: billingMethod } = await supabaseAdmin
    .from("billing_methods")
    .select("id")
    .eq("user_id", pay.user_id)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  await supabaseAdmin.from("subscriptions").upsert(
    {
      user_id: pay.user_id,
      plan_id: pay.item_id,
      status: "active",
      current_period_start: now.toISOString(),
      current_period_end: end.toISOString(),
      billing_method_id: billingMethod?.id ?? null,
      next_billing_at: end.toISOString(),
      last_payment_id: paymentId,
      last_paid_at: now.toISOString(),
      cancel_at_period_end: false,
      failed_attempts: 0,
      updated_at: now.toISOString(),
    },
    { onConflict: "user_id" }
  );

  return NextResponse.json({ ok: true, message: "paid로 동기화 완료" });
}
