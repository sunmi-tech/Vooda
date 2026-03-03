import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PORTONE_API_SECRET =
  process.env.PORTONE_API_SECRET && !process.env.PORTONE_API_SECRET.startsWith("whsec_")
    ? process.env.PORTONE_API_SECRET
    : process.env.PORTONE_CHANNEL_KEY ?? process.env.PORTONE_API_SECRET ?? "";

/**
 * POST /api/payment/complete
 * - 1단계: 프론트 → 서버에 paymentId 전달
 * - 2단계: 서버가 PG(PortOne) 조회 API로 상태 재검증 후 DB 업데이트
 * - 권장: 웹훅 수신 시 DB를 paid로 업데이트 (webhooks/portone)
 */
export async function POST(req: Request) {
  const token = await getToken({
    req: req as Parameters<typeof getToken>[0]["req"],
    secret: process.env.NEXTAUTH_SECRET,
  });
  const userId = (token as { userId?: string } | null)?.userId;
  if (!userId || typeof userId !== "string") {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const paymentId = body?.paymentId ?? body?.payment_id;
  if (typeof paymentId !== "string" || paymentId.length < 1) {
    return NextResponse.json({ error: "Invalid paymentId" }, { status: 400 });
  }

  const { data: payment, error: payErr } = await supabaseAdmin
    .from("payments")
    .select("payment_id, status, item_id, user_id, amount_expected")
    .eq("payment_id", paymentId)
    .eq("user_id", userId)
    .maybeSingle();

  if (payErr || !payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  if (payment.status?.toLowerCase() === "paid") {
    return NextResponse.json({ success: true, status: "paid" });
  }

  if (payment.status?.toLowerCase() === "failed" || payment.status?.toLowerCase() === "cancelled") {
    return NextResponse.json({ success: false, status: payment.status.toLowerCase() });
  }

  // pending → PortOne API로 검증 후 동기화
  if (!PORTONE_API_SECRET) {
    return NextResponse.json({ success: false, status: "pending" });
  }

  const portoneIds = [paymentId];
  if (paymentId.startsWith("pay_")) {
    portoneIds.push(`payment-${paymentId.replace("pay_", "")}`);
  }

  for (const pid of portoneIds) {
    try {
      const res = await fetch(`https://api.portone.io/payments/${encodeURIComponent(pid)}`, {
        headers: { Authorization: `PortOne ${PORTONE_API_SECRET}` },
      });
      if (!res.ok) continue;

      const data = (await res.json()) as { status?: string; amount?: { total?: number }; totalAmount?: number };
      const apiStatus = String(data?.status ?? "").toUpperCase();
      const apiAmount = data?.amount?.total ?? data?.totalAmount;

      if (apiStatus === "PAID") {
        const amountExpected = (payment as { amount_expected?: number }).amount_expected;
        if (apiAmount != null && amountExpected !== apiAmount) {
          return NextResponse.json({ success: false, status: "pending" });
        }

        const now = new Date();
        const end = new Date(now);
        end.setMonth(end.getMonth() + 1);

        await supabaseAdmin
          .from("payments")
          .update({ status: "paid", paid_at: now.toISOString() })
          .eq("payment_id", paymentId);

        const { data: billingMethod } = await supabaseAdmin
          .from("billing_methods")
          .select("id")
          .eq("user_id", userId)
          .eq("status", "active")
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        const { error: subErr } = await supabaseAdmin.from("subscriptions").upsert(
          {
            user_id: userId,
            plan_id: payment.item_id,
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

        if (subErr) {
          console.error("[payment/complete] subscriptions upsert 실패:", subErr);
          return NextResponse.json(
            { success: false, status: "pending", error: subErr.message },
            { status: 500 }
          );
        }

        return NextResponse.json({ success: true, status: "paid" });
      }

      if (apiStatus === "FAILED" || apiStatus === "CANCELLED") {
        await supabaseAdmin
          .from("payments")
          .update({ status: apiStatus.toLowerCase() })
          .eq("payment_id", paymentId);
        return NextResponse.json({ success: false, status: apiStatus.toLowerCase() });
      }
    } catch {
      // continue to next id
    }
  }

  return NextResponse.json({ success: false, status: "pending" });
}
