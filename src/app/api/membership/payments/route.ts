import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

/**
 * GET /api/membership/payments
 * - 현재 사용자의 결제내역 조회
 * - payments 테이블에서 사용자의 결제 내역 조회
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

  // 2) payments 테이블에서 사용자의 결제 내역 조회
  const { data: payments, error: paymentsErr } = await supabaseAdmin
    .from("payments")
    .select("payment_id, status, amount_expected, currency, paid_at, created_at, item_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (paymentsErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: paymentsErr.message }, { status: 500 });
  }

  /** 예약 결제(pending) 행의 예정일 — 구독의 다음 청구 시각과 동일하게 표시 */
  const { data: subscriptionRow } = await supabaseAdmin
    .from("subscriptions")
    .select("next_billing_at, current_period_end, cancel_at_period_end, status")
    .eq("user_id", userId)
    .maybeSingle();

  const subscriptionScheduledAt =
    subscriptionRow?.next_billing_at ?? subscriptionRow?.current_period_end ?? null;

  /** 구독 취소 후에도 payments 행이 잠깐 pending으로 남는 경우 등, 화면상으로는 취소로 맞춤 */
  const pendingShouldShowAsCancelled =
    subscriptionRow?.cancel_at_period_end === true ||
    subscriptionRow?.status === "canceled" ||
    subscriptionRow?.status === "cancelled";

  // 3) 각 결제의 플랜 정보 조회
  const paymentsWithPlan = await Promise.all(
    (payments || []).map(async (payment) => {
      let planName = null;
      if (payment.item_id) {
        const { data: plan } = await supabaseAdmin
          .from("items")
          .select("name")
          .eq("id", payment.item_id)
          .maybeSingle();
        planName = plan?.name ?? null;
      }

      const statusLower = String(payment.status ?? "").toLowerCase();
      const effectiveStatus =
        statusLower === "pending" && pendingShouldShowAsCancelled
          ? "cancelled"
          : payment.status;

      return {
        payment_id: payment.payment_id,
        status: effectiveStatus,
        amount: payment.amount_expected,
        currency: payment.currency,
        plan_name: planName,
        paid_at: payment.paid_at,
        created_at: payment.created_at,
        /** status가 pending일 때만: 다음 자동 결제 예정일(구독 기준) */
        scheduled_for:
          statusLower === "pending" && !pendingShouldShowAsCancelled
            ? subscriptionScheduledAt
            : null,
      };
    })
  );

  return NextResponse.json({
    payments: paymentsWithPlan,
  });
}
