import { NextResponse } from "next/server";
import { Webhook } from "@portone/server-sdk";
import { supabaseAdmin } from "@/libs/supabase-admin";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

// 테스트용: 10 = 10분. 운영 시 0 (한 달)
const SUBSCRIPTION_PERIOD_MINUTES = 0;

const SECRET = process.env.PORTONE_WEBHOOK_SECRET!;
const PORTONE_API_SECRET =
  process.env.PORTONE_API_SECRET && !process.env.PORTONE_API_SECRET.startsWith("whsec_")
    ? process.env.PORTONE_API_SECRET
    : process.env.PORTONE_CHANNEL_KEY ?? process.env.PORTONE_API_SECRET ?? "";

export async function POST(req: Request) {
  try {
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

  const webhookStatusUpper = String(webhookStatus ?? "").toUpperCase();
  const isPaid = webhookStatusUpper === "PAID";
  const isCancelled = webhookStatusUpper === "CANCELLED";
  const isFailed = webhookStatusUpper === "FAILED";
  
  // 웹훅 타입 설정
  let webhookType: string | null = null;
  if (isPaid) {
    webhookType = "Transaction.Paid";
  } else if (isCancelled) {
    webhookType = "Transaction.Cancelled";
  } else if (isFailed) {
    webhookType = "Transaction.Failed";
  }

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
        const payStatusUpperForPaid = String(pay.status ?? "").toUpperCase();
        if (["CANCELLED", "FAILED"].includes(apiStatus) && payStatusUpperForPaid === "PENDING") {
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
    const payStatusUpper = String(pay.status ?? "").toUpperCase();
    if (payStatusUpper === "PAID") {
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
      const errMsg = `Payment update failed: ${updateErr.message}`;
      console.error("[webhook]", errMsg, { matchedPaymentId, paymentId });
      if (webhookId) {
        await supabaseAdmin.from("webhook_events").update({ status: "failed", error_message: errMsg })
          .eq("provider", "portone").eq("webhook_id", webhookId);
      }
      return NextResponse.json({ error: "UPDATE_FAILED", detail: updateErr.message }, { status: 500 });
    }
    if (!updatedRows?.length) {
      const errMsg = `Payment update: 0 rows affected (payment_id: ${matchedPaymentId})`;
      console.error("[webhook]", errMsg);
      if (webhookId) {
        await supabaseAdmin.from("webhook_events").update({ status: "failed", error_message: errMsg })
          .eq("provider", "portone").eq("webhook_id", webhookId);
      }
      return NextResponse.json({ error: "UPDATE_NO_ROWS" }, { status: 500 });
    }

    // 2-5) billing_method 조회 (active 상태인 것, billingKey와 customer_uid 필요)
    const { data: billingMethod } = await supabaseAdmin
      .from("billing_methods")
      .select("id, billing_key, customer_uid")
      .eq("user_id", pay.user_id)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    // plan 정보 조회 (다음 결제 스케줄 등록에 필요)
    const { data: plan } = await supabaseAdmin
      .from("items")
      .select("id, name, price, currency, plan_id")
      .eq("id", pay.item_id)
      .single();

    // items 테이블의 plan_id를 plans 테이블의 id로 변환
    let actualPlanId: string;
    if (plan?.plan_id) {
      actualPlanId = plan.plan_id;
    } else {
      // items.id가 plans.id와 동일한지 확인
      const { data: planCheck } = await supabaseAdmin
        .from("plans")
        .select("id")
        .eq("id", pay.item_id)
        .maybeSingle();
      
      if (planCheck) {
        actualPlanId = pay.item_id;
      } else {
        console.error("[webhook] plans 테이블에 해당 플랜 없음", { item_id: pay.item_id });
        actualPlanId = pay.item_id; // fallback
      }
    }

    // 2-6) 기존 구독 정보 조회 (취소 여부 확인)
    const { data: existingSub } = await supabaseAdmin
      .from("subscriptions")
      .select("cancel_at_period_end, portone_schedule_id, status")
      .eq("user_id", pay.user_id)
      .maybeSingle();

    // 구독이 이미 취소 예정이면 다음 스케줄을 등록하지 않음
    // (이번 결제가 마지막 결제이므로 다음 결제 스케줄 불필요)
    const shouldScheduleNext = !existingSub?.cancel_at_period_end;

    // 2-7) subscriptions 활성화/업데이트
    const now = new Date();
    const periodEnd =
      SUBSCRIPTION_PERIOD_MINUTES > 0
        ? new Date(now.getTime() + SUBSCRIPTION_PERIOD_MINUTES * 60 * 1000)
        : (() => {
            const e = new Date(now);
            e.setMonth(e.getMonth() + 1);
            return e;
          })();

    // cancel_at_period_end가 true이면 이번 결제가 마지막 결제이므로 구독을 canceled로 변경
    const shouldCancelAfterPayment = existingSub?.cancel_at_period_end === true;

    const { error: subErr } = await supabaseAdmin.from("subscriptions").upsert(
      {
        user_id: pay.user_id,
        plan_id: actualPlanId, // plans 테이블의 id 사용
        status: shouldCancelAfterPayment ? "canceled" : "active", // 취소 예정이면 canceled로 변경
        current_period_start: now.toISOString(),
        current_period_end: periodEnd.toISOString(),
        billing_method_id: billingMethod?.id ?? null,
        next_billing_at: shouldCancelAfterPayment ? null : periodEnd.toISOString(), // 취소 예정이면 null
        last_payment_id: matchedPaymentId,
        last_paid_at: now.toISOString(),
        cancel_at_period_end: false, // 결제 완료 후 리셋
        ended_at: shouldCancelAfterPayment ? now.toISOString() : null, // 취소 예정이면 종료일 설정
        failed_attempts: 0, // 결제 성공 시 실패 횟수 초기화
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (subErr) {
      const errMsg = `subscriptions upsert 실패: ${subErr.message}`;
      console.error("[webhook]", errMsg, { user_id: pay.user_id, plan_id: actualPlanId, item_id: pay.item_id });
      if (webhookId) {
        await supabaseAdmin.from("webhook_events").update({ status: "failed", error_message: errMsg })
          .eq("provider", "portone").eq("webhook_id", webhookId);
      }
      return NextResponse.json(
        { error: "SUBSCRIPTION_UPSERT_FAILED", detail: subErr.message },
        { status: 500 }
      );
    }
    if (shouldCancelAfterPayment) {
      console.log("[webhook] 구독 종료 (마지막 결제 완료)", { user_id: pay.user_id, plan_id: actualPlanId, item_id: pay.item_id });
    } else {
      console.log("[webhook] 구독 활성화 성공", { user_id: pay.user_id, plan_id: actualPlanId, item_id: pay.item_id, period_end: periodEnd.toISOString() });
    }

    // 2-8) 다음 결제 스케줄 등록 (한 달 후) - 취소 예정이 아닌 경우에만
    if (shouldScheduleNext && billingMethod?.billing_key && billingMethod?.customer_uid && plan) {
      // 기존 스케줄이 있으면 취소 (중복 방지)
      if (existingSub?.portone_schedule_id) {
        try {
          await fetch(
            `https://api.portone.io/schedules/${encodeURIComponent(existingSub.portone_schedule_id)}/cancel`,
            {
              method: "POST",
              headers: {
                Authorization: `PortOne ${PORTONE_API_SECRET}`,
                "Content-Type": "application/json",
              },
            }
          );
          console.log("[webhook] 기존 스케줄 취소 완료", { schedule_id: existingSub.portone_schedule_id });
        } catch (cancelErr) {
          console.warn("[webhook] 기존 스케줄 취소 실패 (무시하고 계속)", cancelErr);
        }
      }
      const nextPaymentId = `pay_${randomUUID()}`;
      const nextOrderId = `ord_${pay.user_id}_${Date.now()}`;
      const nextPaymentTime = periodEnd.toISOString(); // periodEnd와 동일 (테스트 10분 / 운영 시 한 달)

      // 다음 결제 row를 DB에 먼저 생성 (웹훅 수신 시 조회 가능하도록)
      await supabaseAdmin.from("payments").insert({
        user_id: pay.user_id,
        payment_id: nextPaymentId,
        order_id: nextOrderId,
        item_id: pay.item_id,
        amount_expected: plan.price,
        currency: plan.currency ?? "KRW",
        status: "pending",
      });

      try {
        const scheduleResponse = await fetch(
          `https://api.portone.io/payments/${encodeURIComponent(nextPaymentId)}/schedule`,
          {
            method: "POST",
            headers: {
              Authorization: `PortOne ${PORTONE_API_SECRET}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              payment: {
                billingKey: billingMethod.billing_key,
                orderName: plan.name,
                customer: {
                  id: billingMethod.customer_uid,
                },
                amount: {
                  total: plan.price,
                },
                currency: plan.currency,
              },
              timeToPay: nextPaymentTime,
            }),
          }
        );

        if (scheduleResponse.ok) {
          const scheduleData = await scheduleResponse.json().catch(() => ({}));
          const scheduleId = scheduleData?.scheduleId || scheduleData?.id || null;

          // 스케줄 ID를 subscriptions에 저장
          if (scheduleId) {
            await supabaseAdmin
              .from("subscriptions")
              .update({
                portone_schedule_id: scheduleId,
                updated_at: new Date().toISOString(),
              })
              .eq("user_id", pay.user_id);

            console.log("[webhook] 다음 결제 스케줄 등록 성공", {
              schedule_id: scheduleId,
              next_payment_id: nextPaymentId,
              next_billing_at: nextPaymentTime,
            });
          } else {
            console.warn("[webhook] 스케줄 응답에 scheduleId가 없음", scheduleData);
          }
        } else {
          const errBody = await scheduleResponse.json().catch(() => ({}));
          console.error("[webhook] 다음 결제 스케줄 등록 실패", {
            status: scheduleResponse.status,
            body: errBody,
          });
        }
      } catch (scheduleErr) {
        console.error("[webhook] 다음 결제 스케줄 등록 중 예외 발생", scheduleErr);
        // 스케줄 등록 실패해도 결제는 성공했으므로 계속 진행
      }
    } else {
      if (!shouldScheduleNext) {
        console.log("[webhook] 구독 취소 예정이므로 다음 결제 스케줄 등록 건너뜀");
      } else {
        console.warn("[webhook] 다음 결제 스케줄 등록 건너뜀", {
          has_billing_key: !!billingMethod?.billing_key,
          has_customer_uid: !!billingMethod?.customer_uid,
          has_plan: !!plan,
        });
      }
    }

    if (webhookId) {
      await supabaseAdmin.from("webhook_events").update({
        status: "processed",
        processed_at: new Date().toISOString(),
      }).eq("provider", "portone").eq("webhook_id", webhookId);
    }

    return NextResponse.json({ ok: true });
  }

  // 3) 결제 실패/취소 처리 (body.status 기준)
  if (isFailed || isCancelled) {
    // 3-0) PortOne 결제내역 단건조회 API로 검증 (위/변조 방지)
    type PortonePayment = { status?: string; amount?: { total?: number }; totalAmount?: number };
    let portonePayment: PortonePayment | null = null;
    try {
      const url = `https://api.portone.io/payments/${encodeURIComponent(paymentId)}`;
      console.log("[webhook] PortOne 결제조회 요청 (취소/실패):", url);
      const res = await fetch(url, {
        headers: { Authorization: `PortOne ${PORTONE_API_SECRET}` },
      });
      const bodyText = await res.text();
      console.log("[webhook] PortOne 결제조회 응답 (취소/실패):", {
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

    // 3-1) DB에서 결제 정보 조회 (payment_id 또는 dbPaymentId로 시도)
    let pay: { user_id: string; item_id: string; status: string } | null = null;
    let matchedPaymentId: string | null = null;
    for (const pid of [dbPaymentId, paymentId]) {
      const { data, error } = await supabaseAdmin
        .from("payments")
        .select("user_id, item_id, status")
        .eq("payment_id", pid)
        .maybeSingle();
      if (!error && data) {
        pay = data;
        matchedPaymentId = pid;
        break;
      }
    }

    if (!pay || !matchedPaymentId) {
      console.error("[webhook] Payment not found in DB (취소/실패):", { paymentId, dbPaymentId });
      if (webhookId) {
        await supabaseAdmin.from("webhook_events").update({
          status: "processed",
          processed_at: new Date().toISOString(),
        }).eq("provider", "portone").eq("webhook_id", webhookId);
      }
      return NextResponse.json({ ok: true, ignored: true, reason: "payment_not_in_db" });
    }

    // 3-2) PortOne API 검증: status 확인 (API 성공 시)
    // 취소/실패 웹훅은 웹훅을 신뢰. API가 아직 갱신되지 않아 PAID를 반환해도 무시하지 않음.
    if (portonePayment) {
      const apiStatus = String(portonePayment.status ?? "").toUpperCase();
      const expectedStatus = isCancelled ? "CANCELLED" : "FAILED";
      if (apiStatus !== expectedStatus) {
        console.warn("[webhook] 웹훅과 PortOne API 상태 불일치 (웹훅 우선 처리):", {
          webhook_status: webhookStatusUpper,
          api_status: apiStatus,
        });
      }
    } else {
      console.warn("[webhook] PortOne 결제조회 API 미실행/실패 - 웹훅만 신뢰하고 진행");
    }

    // 3-3) 이미 처리된 결제인지 확인
    const finalStatus = isCancelled ? "CANCELLED" : "FAILED";
    const payStatusUpper = String(pay.status ?? "").toUpperCase();
    if (payStatusUpper === finalStatus) {
      console.log("[webhook] 이미 처리된 결제 (취소/실패):", { payment_id: matchedPaymentId, status: pay.status });
      if (webhookId) {
        await supabaseAdmin.from("webhook_events").update({
          status: "processed",
          processed_at: new Date().toISOString(),
        }).eq("provider", "portone").eq("webhook_id", webhookId);
      }
      return NextResponse.json({ ok: true, duplicated: true });
    }

    // 3-4) 결제 상태 업데이트 (payments_status_ck: pending, paid, failed 등만 허용)
    const dbStatus = finalStatus.toLowerCase() === "cancelled" ? "failed" : finalStatus.toLowerCase();
    const { error: updateErr } = await supabaseAdmin
      .from("payments")
      .update({ status: dbStatus })
      .eq("payment_id", matchedPaymentId);

    if (updateErr) {
      const errMsg = `Payment update failed (취소/실패): ${updateErr.message}`;
      console.error("[webhook]", errMsg);
      if (webhookId) {
        await supabaseAdmin.from("webhook_events").update({ status: "failed", error_message: errMsg })
          .eq("provider", "portone").eq("webhook_id", webhookId);
      }
      return NextResponse.json({ error: "UPDATE_FAILED", detail: updateErr.message }, { status: 500 });
    }

    console.log("[webhook] 결제 상태 업데이트 완료 (취소/실패):", { payment_id: matchedPaymentId, status: finalStatus });

    // 3-5) 취소된 결제가 구독과 연결된 경우 구독 취소
    // - pay가 paid였거나, subscription.last_payment_id가 이 결제와 일치 (웹훅 재처리 시 pay는 이미 failed)
    let shouldCancelSubscription = isCancelled && pay.user_id && payStatusUpper === "PAID";
    if (isCancelled && pay.user_id && !shouldCancelSubscription) {
      const { data: sub } = await supabaseAdmin
        .from("subscriptions")
        .select("last_payment_id")
        .eq("user_id", pay.user_id)
        .eq("status", "active")
        .maybeSingle();
      shouldCancelSubscription = sub?.last_payment_id === matchedPaymentId;
    }

    if (shouldCancelSubscription) {
      const now = new Date();

      // 기존 스케줄 취소
      const { data: existingSub } = await supabaseAdmin
        .from("subscriptions")
        .select("portone_schedule_id")
        .eq("user_id", pay.user_id)
        .eq("status", "active")
        .maybeSingle();

      if (existingSub?.portone_schedule_id) {
        try {
          await fetch(
            `https://api.portone.io/schedules/${encodeURIComponent(existingSub.portone_schedule_id)}/cancel`,
            {
              method: "POST",
              headers: {
                Authorization: `PortOne ${PORTONE_API_SECRET}`,
                "Content-Type": "application/json",
              },
            }
          );
          console.log("[webhook] 기존 결제 스케줄 취소 완료", { schedule_id: existingSub.portone_schedule_id });
        } catch (cancelErr) {
          console.warn("[webhook] 기존 결제 스케줄 취소 실패 (무시하고 계속)", cancelErr);
        }
      }

      // 구독 취소 처리 (subscriptions_status_check 제약: "canceled" 사용)
      const { data: subUpdated, error: subErr } = await supabaseAdmin
        .from("subscriptions")
        .update({
          status: "canceled",
          canceled_at: now.toISOString(),
          ended_at: now.toISOString(),
          updated_at: now.toISOString(),
          portone_schedule_id: null, // 스케줄 ID 제거
        })
        .eq("user_id", pay.user_id)
        .eq("status", "active")
        .select("user_id");

      if (subErr) {
        console.error("[webhook] 구독 취소 업데이트 실패:", subErr, { user_id: pay.user_id, payment_id: matchedPaymentId });
      } else if (!subUpdated?.length) {
        console.warn("[webhook] 구독 취소: 매칭되는 active 구독 없음", { user_id: pay.user_id });
      } else {
        console.log("[webhook] 결제 취소로 인한 구독 취소 처리 완료", { user_id: pay.user_id, payment_id: matchedPaymentId });
      }
    } else if (isCancelled && pay.user_id) {
      console.log("[webhook] 구독 취소 건너뜀 (해당 결제와 연결된 active 구독 없음)", {
        user_id: pay.user_id,
        pay_status: pay.status,
        payment_id: matchedPaymentId,
      });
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
  } catch (error) {
    // 예상치 못한 에러 처리
    const webhookId = (req.headers.get("webhook-id") ?? "") as string;
    console.error("[webhook] 예상치 못한 에러 발생:", error);
    
    if (webhookId) {
      try {
        const errMsg = error instanceof Error ? error.message : String(error);
        await supabaseAdmin.from("webhook_events").update({ status: "failed", error_message: errMsg })
          .eq("provider", "portone").eq("webhook_id", webhookId);
      } catch (eventUpdateErr) {
        console.error("[webhook] webhook_events 업데이트 중 예외 발생 (최상위 catch):", eventUpdateErr);
      }
    }
    
    return NextResponse.json(
      { error: "INTERNAL_ERROR", detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
