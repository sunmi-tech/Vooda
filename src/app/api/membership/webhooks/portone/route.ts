import { NextResponse } from "next/server";
import { Webhook } from "@portone/server-sdk";
import { supabaseAdmin } from "@/libs/supabase-admin";

export const runtime = "nodejs";
const SECRET = process.env.PORTONE_WEBHOOK_SECRET!;
const PORTONE_API_SECRET =
  process.env.PORTONE_API_SECRET && !process.env.PORTONE_API_SECRET.startsWith("whsec_")
    ? process.env.PORTONE_API_SECRET
    : process.env.PORTONE_CHANNEL_KEY ?? process.env.PORTONE_API_SECRET ?? "";

export async function POST(req: Request) {
  const payload = await req.text();

  const headers = {
    "webhook-id": req.headers.get("webhook-id") ?? "",
    "webhook-signature": req.headers.get("webhook-signature") ?? "",
    "webhook-timestamp": req.headers.get("webhook-timestamp") ?? "",
  };

  try {
    await Webhook.verify(SECRET, payload, headers);
  } catch {
    return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 401 });
  }

  const webhookId = headers["webhook-id"];

  // 웹훅 body: { tx_id, payment_id, status } (서명 검증됨)
  let body: { tx_id?: string; payment_id?: string; status?: string };
  try {
    body = JSON.parse(payload) as typeof body;
  } catch {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }
  const paymentId = body.payment_id;
  const webhookStatus = body.status;
  if (!paymentId) return NextResponse.json({ ok: true, ignored: true });

  const isPaid = String(webhookStatus ?? "").toUpperCase() === "PAID";
  const webhookType = isPaid ? "Transaction.Paid" : null;

  // payment_id: 이미 pay_xxx 형식 (payment-xxx면 변환)
  const dbPaymentId = paymentId.startsWith("payment-")
    ? `pay_${paymentId.replace("payment-", "")}`
    : paymentId;

  // 1) 중복 방지: webhook_events에 먼저 기록
  if (webhookId) {
    const { error } = await supabaseAdmin.from("webhook_events").insert({
      provider: "portone",
      webhook_id: webhookId,
      type: webhookType,
      payment_id: paymentId,
      raw: body,
      status: "received",
    });

    // UNIQUE 충돌 = 동일 웹훅 재발송. 바로 리턴하지 않고 결제 처리 시도 (이전에 실패했을 수 있음)
    if (error && (error as { code?: string }).code === "23505") {
      // 이미 processed인지 확인
      const { data: existing } = await supabaseAdmin
        .from("webhook_events")
        .select("status")
        .eq("provider", "portone")
        .eq("webhook_id", webhookId)
        .single();
      if (existing?.status === "processed") {
        return NextResponse.json({ ok: true, duplicated: true });
      }
    }
  }

  console.log("[webhook] 수신", { type: webhookType, paymentId, dbPaymentId, status: webhookStatus, isPaid });

  // 2) 결제 성공 처리 (웹훅 payload status가 Paid면 PortOne API로 검증 후 처리)
  if (isPaid) {
    // 2-0) PortOne 결제내역 단건조회 API로 검증 (위/변조 방지)
    type PortonePayment = { status?: string; amount?: { total?: number }; totalAmount?: number };
    let portonePayment: PortonePayment | null = null;
    try {
      const url = `https://api.portone.io/payments/${encodeURIComponent(paymentId)}`;
      console.log("[webhook] PortOne 결제조회 요청:", url);
      const res = await fetch(url, {
        headers: { Authorization: `PortOne ${PORTONE_API_SECRET}` },
      });
      const bodyText = await res.text();
      console.log("[webhook] PortOne 결제조회 응답:", {
        ok: res.ok,
        status: res.status,
        body: bodyText?.slice(0, 500),
      });
      if (res.ok) {
        try {
          portonePayment = JSON.parse(bodyText) as PortonePayment;
        } catch {
          console.error("[webhook] PortOne 응답 JSON 파싱 실패");
        }
      } else {
        console.error("[webhook] PortOne API 실패:", res.status, bodyText);
      }
    } catch (e) {
      console.error("[webhook] PortOne 결제조회 API 예외:", e);
    }

    // 2-1) DB에서 결제 정보 조회 (payment_id 또는 dbPaymentId로 시도)
    let pay: { user_id: string; item_id: string; status: string } | null = null;
    let matchedPaymentId: string | null = null;
    for (const pid of [dbPaymentId, paymentId]) {
      const { data, error } = await supabaseAdmin
        .from("payments")
        .select("user_id, item_id, status, amount_expected, currency")
        .eq("payment_id", pid)
        .maybeSingle();
      if (!error && data) {
        pay = data;
        matchedPaymentId = pid;
        break;
      }
    }

    if (!pay || !matchedPaymentId) {
      console.error("Payment not found in DB:", { paymentId, dbPaymentId });
      return NextResponse.json({ ok: true, ignored: true, reason: "payment_not_in_db" });
    }

    // 2-2) PortOne API 검증: status·금액 확인 (API 성공 시)
    const payWithAmount = pay as { amount_expected?: number; currency?: string };
    if (portonePayment) {
      const apiAmount = portonePayment.amount?.total ?? portonePayment.totalAmount;
      const apiStatus = String(portonePayment.status ?? "").toUpperCase();
      if (apiStatus !== "PAID") {
        console.error("PortOne API status not PAID:", apiStatus);
        // 웹훅은 Paid인데 API가 CANCELLED/FAILED → 실제 취소/실패 상태로 DB 반영
        if (["CANCELLED", "FAILED"].includes(apiStatus) && pay.status === "pending") {
          await supabaseAdmin
            .from("payments")
            .update({ status: "failed" })
            .eq("payment_id", matchedPaymentId);
        }
        return NextResponse.json({ ok: true, ignored: true, reason: `portone_status: ${apiStatus}` });
      }
      if (apiAmount != null && payWithAmount.amount_expected !== apiAmount) {
        console.error("Amount mismatch:", { expected: payWithAmount.amount_expected, actual: apiAmount });
        return NextResponse.json({ error: "AMOUNT_MISMATCH" }, { status: 400 });
      }
    } else {
      console.warn("[webhook] PortOne 결제조회 API 미실행/실패 - 웹훅만 신뢰하고 진행");
    }

    // 2-3) 이미 처리된 결제인지 확인
    if (pay.status === "paid") {
      return NextResponse.json({ ok: true, duplicated: true });
    }

    // 2-4) 결제 확정 처리 (매칭된 payment_id로 업데이트)
    const { data: updatedRows, error: updateErr } = await supabaseAdmin
      .from("payments")
      .update({
        status: "paid",
        paid_at: new Date().toISOString(),
      })
      .eq("payment_id", matchedPaymentId)
      .select("payment_id");

    if (updateErr) {
      console.error("Payment update failed:", updateErr);
      if (webhookId) {
        await supabaseAdmin.from("webhook_events").update({ status: "failed" })
          .eq("provider", "portone").eq("webhook_id", webhookId);
      }
      return NextResponse.json({ error: "UPDATE_FAILED", detail: updateErr.message }, { status: 500 });
    }
    if (!updatedRows?.length) {
      console.error("Payment update: 0 rows affected", { matchedPaymentId });
      if (webhookId) {
        await supabaseAdmin.from("webhook_events").update({ status: "failed" })
          .eq("provider", "portone").eq("webhook_id", webhookId);
      }
      return NextResponse.json({ error: "UPDATE_NO_ROWS" }, { status: 500 });
    }

    // 2-5) subscriptions 활성화
    const now = new Date();
    const end = new Date(now);
    end.setMonth(end.getMonth() + 1);

    const { error: subErr } = await supabaseAdmin.from("subscriptions").upsert(
      {
        user_id: pay.user_id,
        plan_id: pay.item_id,
        status: "active",
        current_period_start: now.toISOString(),
        current_period_end: end.toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (subErr) {
      console.error("[webhook] subscriptions upsert 실패:", subErr);
      return NextResponse.json(
        { error: "SUBSCRIPTION_UPSERT_FAILED", detail: subErr.message },
        { status: 500 }
      );
    }
    console.log("[webhook] 구독 활성화 성공", { user_id: pay.user_id, plan_id: pay.item_id, period_end: end.toISOString() });

    if (webhookId) {
      await supabaseAdmin.from("webhook_events").update({
        status: "processed",
        processed_at: new Date().toISOString(),
      }).eq("provider", "portone").eq("webhook_id", webhookId);
    }

    return NextResponse.json({ ok: true });
  }

  // 3) 결제 실패/취소 처리 (body.status 기준)
  const isFailed = ["failed", "cancelled", "Failed", "Cancelled"].includes(String(webhookStatus ?? ""));
  if (isFailed) {
    const { data: pay } = await supabaseAdmin
      .from("payments")
      .select("status")
      .eq("payment_id", dbPaymentId)
      .single();

    if (pay && pay.status === "pending") {
      await supabaseAdmin
        .from("payments")
        .update({
          status: "failed",
        })
        .eq("payment_id", dbPaymentId);
    }

    if (webhookId) {
      await supabaseAdmin.from("webhook_events").update({
        status: "processed",
        processed_at: new Date().toISOString(),
      }).eq("provider", "portone").eq("webhook_id", webhookId);
    }

    return NextResponse.json({ ok: true });
  }

  console.log("[webhook] 미처리", { type: webhookType, status: webhookStatus, paymentId });
  return NextResponse.json({ ok: true, ignored: true });
}
