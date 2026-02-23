import { NextResponse } from "next/server";
import { Webhook, PortOneClient } from "@portone/server-sdk";
import { supabaseAdmin } from "@/libs/supabase-admin";

export const runtime = "nodejs";
const SECRET = process.env.PORTONE_WEBHOOK_SECRET!;
const PORTONE_API_SECRET = process.env.PORTONE_API_SECRET!;

export async function POST(req: Request) {
  const payload = await req.text();

  const headers = {
    "webhook-id": req.headers.get("webhook-id") ?? "",
    "webhook-signature": req.headers.get("webhook-signature") ?? "",
    "webhook-timestamp": req.headers.get("webhook-timestamp") ?? "",
  };

  let webhook: any;
  try {
    webhook = await Webhook.verify(SECRET, payload, headers);
  } catch {
    return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 401 });
  }

  const webhookId = headers["webhook-id"];

  // 1) 중복 방지: webhook_events에 먼저 기록
  if (webhookId) {
    const { error } = await supabaseAdmin.from("webhook_events").insert({
      provider: "portone",
      webhook_id: webhookId,
      type: webhook.type ?? null,
      payment_id: webhook?.data?.paymentId ?? null,
      raw: webhook,
      status: "received",
    });

    // UNIQUE 충돌이면 이미 처리한 이벤트
    if (error && (error as any).code === "23505") {
      return NextResponse.json({ ok: true, duplicated: true });
    }
  }

  const paymentId = webhook?.data?.paymentId;
  if (!paymentId) return NextResponse.json({ ok: true, ignored: true });

  // 2) 결제 성공 이벤트 처리 (type 값은 PortOne 이벤트명에 맞춰)
  if (webhook.type === "Transaction.Paid") {
    // 2-1) Portone API로 실제 결제 정보 조회 (보안 검증)
    let paymentResponse;
    try {
      const portone = PortOneClient({ secret: PORTONE_API_SECRET });
      paymentResponse = await portone.payment.getPayment({ paymentId });
    } catch (error) {
      console.error("PortOne payment.getPayment error:", error);
      return NextResponse.json({ error: "PAYMENT_VERIFICATION_FAILED" }, { status: 500 });
    }

    // 2-2) 결제 정보가 실제로 존재하는지 확인
    if (paymentResponse === null) {
      // 웹훅 정보와 일치하는 결제건이 실제로는 존재하지 않는 경우
      return NextResponse.json({ ok: true, ignored: true, reason: "payment_not_found" });
    }

    // PortOne SDK의 Payment 타입에 맞게 속성 접근
    const payment = paymentResponse as any;
    const status = payment.status;
    const amount = payment.amount || { total: payment.totalAmount, currency: payment.currency };

    // 2-3) DB에서 결제 정보 조회
    const { data: pay, error: payErr } = await supabaseAdmin
      .from("payments")
      .select("user_id, plan_id, status, amount_expected, currency")
      .eq("payment_id", paymentId)
      .single();

    if (payErr || !pay) {
      console.error("Payment not found in DB:", paymentId);
      return NextResponse.json({ ok: true, ignored: true, reason: "payment_not_in_db" });
    }

    // 2-4) 금액 검증 (위/변조 방지)
    if (pay.amount_expected !== amount.total) {
      console.error("Amount mismatch:", {
        expected: pay.amount_expected,
        actual: amount.total,
        paymentId,
      });
      return NextResponse.json({ error: "AMOUNT_MISMATCH" }, { status: 400 });
    }

    // 2-5) 통화 검증
    if (pay.currency !== amount.currency) {
      console.error("Currency mismatch:", {
        expected: pay.currency,
        actual: amount.currency,
        paymentId,
      });
      return NextResponse.json({ error: "CURRENCY_MISMATCH" }, { status: 400 });
    }

    // 2-6) 결제 상태가 PAID인지 확인
    if (status !== "PAID") {
      return NextResponse.json({ ok: true, ignored: true, reason: `status_not_paid: ${status}` });
    }

    // 2-7) 이미 처리된 결제인지 확인
    if (pay.status === "paid") {
      return NextResponse.json({ ok: true, duplicated: true });
    }

    // 2-8) 결제 확정 처리
    await supabaseAdmin.from("payments").update({
      status: "paid",
      paid_at: new Date().toISOString(),
      raw_webhook: webhook,
    }).eq("payment_id", paymentId);

    // 2-9) subscriptions 활성화
    const now = new Date();
    const end = new Date(now);
    end.setMonth(end.getMonth() + 1);

    await supabaseAdmin.from("subscriptions").upsert({
      user_id: pay.user_id,
      plan_id: pay.plan_id,
      status: "active",
      current_period_start: now.toISOString(),
      current_period_end: end.toISOString(),
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" });

    if (webhookId) {
      await supabaseAdmin.from("webhook_events").update({
        status: "processed",
        processed_at: new Date().toISOString(),
      }).eq("provider", "portone").eq("webhook_id", webhookId);
    }

    return NextResponse.json({ ok: true });
  }

  // 3) 결제 실패/취소 이벤트도 필요하면 여기서 payments.failed/cancelled 처리
  // (정확한 실패 이벤트명은 PortOne 문서/실제 payload 기준으로 매핑)

  return NextResponse.json({ ok: true, ignored: true });
}
