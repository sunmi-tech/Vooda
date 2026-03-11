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

      return {
        payment_id: payment.payment_id,
        status: payment.status,
        amount: payment.amount_expected,
        currency: payment.currency,
        plan_name: planName,
        paid_at: payment.paid_at,
        created_at: payment.created_at,
      };
    })
  );

  return NextResponse.json({
    payments: paymentsWithPlan,
  });
}
