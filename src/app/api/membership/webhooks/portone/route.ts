import { NextResponse } from "next/server";
import { Webhook } from "@portone/server-sdk";
import { supabaseAdmin } from "@/libs/supabase-admin";

export const runtime = "nodejs";
const SECRET = process.env.PORTONE_WEBHOOK_SECRET!;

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
    // payments 확정
    const { data: pay } = await supabaseAdmin
      .from("payments")
      .select("user_id, plan_id, status")
      .eq("payment_id", paymentId)
      .single();

    if (pay && pay.status !== "paid") {
      await supabaseAdmin.from("payments").update({
        status: "paid",
        paid_at: new Date().toISOString(),
        raw_webhook: webhook,
      }).eq("payment_id", paymentId);

      // subscriptions 활성화
      const now = new Date();
      const end = new Date(now); end.setMonth(end.getMonth() + 1);

      await supabaseAdmin.from("subscriptions").upsert({
        user_id: pay.user_id,
        plan_id: pay.plan_id,
        status: "active",
        current_period_start: now.toISOString(),
        current_period_end: end.toISOString(),
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
    }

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
