import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";
import { randomUUID } from "crypto";

type Body = {
  plan_id: string; // items 테이블의 id
};

const PORTONE_API_SECRET = process.env.PORTONE_API_SECRET!;

const log = (msg: string, data?: unknown) => {
  console.log(`[subscription-upgrade] ${msg}`, data ?? "");
};

/**
 * POST /api/membership/subscription/upgrade
 * 플랜 업그레이드 API (일할 계산 적용)
 * 
 * 1. 로그인 사용자 확인
 * 2. 현재 active subscription 조회
 * 3. 현재 plan / target plan 가격 조회
 * 4. target plan이 상위 플랜인지 검증
 * 5. remaining ratio 계산
 * 6. proration amount 계산
 * 7. billing_method 조회
 * 8. PortOne 빌링키 즉시 결제 호출
 * 9. 결제 성공 시 DB transaction
 * 10. 응답 반환
 */
export async function POST(req: Request) {
  log("POST 요청 수신");

  // 1) 인증(NextAuth)
  const token = await getToken({
    req: req as Parameters<typeof getToken>[0]["req"],
    secret: process.env.NEXTAUTH_SECRET,
  });
  const userId = (token as { userId?: string } | null)?.userId;

  if (!userId || typeof userId !== "string") {
    return NextResponse.json({ error: "UNAUTHORIZED", detail: "로그인이 필요합니다" }, { status: 401 });
  }

  // 2) Body 파싱
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "INVALID_JSON", detail: "요청 본문이 올바른 JSON이 아닙니다" }, { status: 400 });
  }

  const targetPlanId = body.plan_id?.trim();
  if (!targetPlanId) {
    return NextResponse.json({ error: "BAD_REQUEST", detail: "plan_id is required" }, { status: 400 });
  }

  // 3) 현재 활성 구독 조회
  const { data: subscription, error: subErr } = await supabaseAdmin
    .from("subscriptions")
    .select("id, plan_id, status, current_period_start, current_period_end, billing_method_id")
    .eq("user_id", userId)
    .in("status", ["active", "trialing"])
    .maybeSingle();

  if (subErr) {
    log("구독 조회 실패", { userId, subErr: subErr.message });
    return NextResponse.json({ error: "DB_ERROR", detail: subErr.message }, { status: 500 });
  }

  if (!subscription) {
    return NextResponse.json(
      { error: "NO_ACTIVE_SUBSCRIPTION", detail: "활성 구독이 없습니다. 새로 구독해주세요." },
      { status: 400 }
    );
  }

  // 4) 현재 플랜 정보 조회 (items 테이블)
  let currentItemId: string;
  const { data: currentPlan } = await supabaseAdmin
    .from("plans")
    .select("id, name")
    .eq("id", subscription.plan_id)
    .maybeSingle();

  if (!currentPlan) {
    return NextResponse.json({ error: "CURRENT_PLAN_NOT_FOUND", detail: "현재 플랜을 찾을 수 없습니다" }, { status: 404 });
  }

  // items 테이블에서 현재 플랜의 item_id 찾기
  const { data: currentItem } = await supabaseAdmin
    .from("items")
    .select("id, price, currency, plan_id")
    .or(`plan_id.eq.${subscription.plan_id},id.eq.${subscription.plan_id}`)
    .maybeSingle();

  if (!currentItem) {
    return NextResponse.json({ error: "CURRENT_ITEM_NOT_FOUND", detail: "현재 플랜 아이템을 찾을 수 없습니다" }, { status: 404 });
  }
  currentItemId = currentItem.id;

  // 5) 타겟 플랜 정보 조회 (items 테이블)
  const { data: targetItem, error: targetItemErr } = await supabaseAdmin
    .from("items")
    .select("id, name, price, currency, plan_id, is_active")
    .eq("id", targetPlanId)
    .single();

  if (targetItemErr || !targetItem) {
    log("타겟 플랜 조회 실패", { targetPlanId, targetItemErr: targetItemErr?.message });
    return NextResponse.json({ error: "TARGET_PLAN_NOT_FOUND", detail: "타겟 플랜을 찾을 수 없습니다" }, { status: 404 });
  }

  if (!targetItem.is_active) {
    return NextResponse.json({ error: "PLAN_INACTIVE", detail: "해당 플랜은 현재 구독할 수 없습니다" }, { status: 400 });
  }

  // 같은 플랜으로 업그레이드 시도 방지
  if (currentItem.id === targetItem.id || currentItem.plan_id === targetItem.plan_id) {
    return NextResponse.json({ error: "SAME_PLAN", detail: "이미 같은 플랜을 사용 중입니다" }, { status: 400 });
  }

  // 6) 타겟 플랜이 상위 플랜인지 검증 (가격 비교)
  if (targetItem.price <= currentItem.price) {
    return NextResponse.json(
      { error: "NOT_UPGRADE", detail: "상위 플랜으로만 업그레이드할 수 있습니다" },
      { status: 400 }
    );
  }

  // 7) remaining ratio 계산 (남은 기간 / 전체 기간)
  const now = new Date();
  const periodStart = new Date(subscription.current_period_start);
  const periodEnd = new Date(subscription.current_period_end);
  const totalPeriodMs = periodEnd.getTime() - periodStart.getTime();
  const remainingMs = periodEnd.getTime() - now.getTime();

  if (remainingMs <= 0) {
    // 기간이 이미 만료된 경우 전체 금액 결제
    const prorationAmount = targetItem.price;
    log("기간 만료로 전체 금액 결제", { prorationAmount });

    // 기존 구독을 업데이트하고 새 결제 진행
    return await processUpgrade(
      userId,
      subscription,
      currentItem,
      targetItem,
      prorationAmount,
      targetItem.price, // 전체 금액
      now,
      periodEnd
    );
  }

  const remainingRatio = remainingMs / totalPeriodMs;
  log("remaining ratio 계산", {
    totalPeriodMs,
    remainingMs,
    remainingRatio,
    periodStart: periodStart.toISOString(),
    periodEnd: periodEnd.toISOString(),
    now: now.toISOString(),
  });

  // 8) proration amount 계산
  // 새 플랜의 남은 기간 가격 - 현재 플랜의 남은 기간 가격
  const currentPlanRemainingValue = currentItem.price * remainingRatio;
  const targetPlanRemainingValue = targetItem.price * remainingRatio;
  const prorationAmount = Math.max(0, targetPlanRemainingValue - currentPlanRemainingValue);

  log("proration 계산", {
    currentPlanPrice: currentItem.price,
    targetPlanPrice: targetItem.price,
    currentPlanRemainingValue,
    targetPlanRemainingValue,
    prorationAmount,
  });

  if (prorationAmount <= 0) {
    return NextResponse.json({ error: "INVALID_PRATION", detail: "일할 계산 금액이 올바르지 않습니다" }, { status: 400 });
  }

  // 9) 업그레이드 처리
  return await processUpgrade(
    userId,
    subscription,
    currentItem,
    targetItem,
    prorationAmount,
    targetItem.price, // 다음 결제일부터는 전체 금액
    now,
    periodEnd
  );
}

async function processUpgrade(
  userId: string,
  subscription: { id: string; plan_id: string; billing_method_id: string | null },
  currentItem: { id: string; price: number; currency: string },
  targetItem: { id: string; name: string; price: number; currency: string; plan_id: string | null },
  prorationAmount: number,
  nextBillingAmount: number,
  now: Date,
  currentPeriodEnd: Date
) {
  // 1) billing_method 조회
  let billingMethod: { billing_key: string; customer_uid: string } | null = null;
  if (subscription.billing_method_id) {
    const { data: bm } = await supabaseAdmin
      .from("billing_methods")
      .select("billing_key, customer_uid")
      .eq("id", subscription.billing_method_id)
      .eq("status", "active")
      .maybeSingle();

    if (bm) {
      billingMethod = bm;
    }
  }

  if (!billingMethod) {
    return NextResponse.json(
      { error: "NO_BILLING_METHOD", detail: "결제 수단이 등록되어 있지 않습니다. 먼저 결제 수단을 등록해주세요." },
      { status: 400 }
    );
  }

  // 2) 타겟 플랜의 plans 테이블 id 찾기
  let targetPlanId: string;
  if (targetItem.plan_id) {
    targetPlanId = targetItem.plan_id;
  } else {
    // items.id가 plans.id와 동일한지 확인
    const { data: planCheck } = await supabaseAdmin
      .from("plans")
      .select("id")
      .eq("id", targetItem.id)
      .maybeSingle();

    if (planCheck) {
      targetPlanId = targetItem.id;
    } else {
      return NextResponse.json({ error: "PLAN_NOT_FOUND", detail: "플랜을 찾을 수 없습니다" }, { status: 404 });
    }
  }

  // 3) PortOne 즉시 결제 (proration amount)
  const paymentId = `pay_${randomUUID()}`;
  const orderId = `ord_${userId}_${Date.now()}`;

  // payments 테이블에 기록
  await supabaseAdmin.from("payments").insert({
    user_id: userId,
    payment_id: paymentId,
    order_id: orderId,
    item_id: targetItem.id,
    amount_expected: Math.round(prorationAmount),
    currency: targetItem.currency ?? "KRW",
    status: "pending",
  });

  // PortOne 즉시 결제 API 호출
  const paymentResponse = await fetch("https://api.portone.io/payments/billing-key", {
    method: "POST",
    headers: {
      Authorization: `PortOne ${PORTONE_API_SECRET}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      billingKey: billingMethod.billing_key,
      orderName: `${targetItem.name} 업그레이드 (일할 계산)`,
      customer: { id: billingMethod.customer_uid },
      amount: { total: Math.round(prorationAmount) },
      currency: targetItem.currency ?? "KRW",
    }),
  });

  const paymentBodyText = await paymentResponse.text();
  let paymentData: Record<string, unknown> = {};
  try {
    paymentData = paymentBodyText ? (JSON.parse(paymentBodyText) as Record<string, unknown>) : {};
  } catch {
    /* ignore */
  }

  if (!paymentResponse.ok) {
    log("PortOne 즉시 결제 실패", {
      status: paymentResponse.status,
      body: paymentBodyText?.slice(0, 500),
    });
    // payments 상태를 failed로 업데이트
    await supabaseAdmin
      .from("payments")
      .update({ status: "failed" })
      .eq("payment_id", paymentId);

    return NextResponse.json(
      {
        error: "PAYMENT_FAILED",
        detail: (paymentData as { message?: string })?.message ?? paymentBodyText ?? "결제에 실패했습니다",
      },
      { status: 502 }
    );
  }

  // 4) 결제 성공 시 DB transaction
  const transactionId = (paymentData as { transactionId?: string })?.transactionId ?? paymentId;

  // payments 업데이트
  await supabaseAdmin
    .from("payments")
    .update({
      status: "paid",
      paid_at: now.toISOString(),
    })
    .eq("payment_id", paymentId);

  // subscriptions 업데이트
  const { error: updateErr } = await supabaseAdmin
    .from("subscriptions")
    .update({
      plan_id: targetPlanId,
      last_payment_id: paymentId,
      last_paid_at: now.toISOString(),
      updated_at: now.toISOString(),
      // current_period_end는 그대로 유지 (기존 구독 기간 유지)
    })
    .eq("id", subscription.id);

  if (updateErr) {
    log("subscriptions 업데이트 실패", updateErr);
    return NextResponse.json({ error: "DB_ERROR", detail: updateErr.message }, { status: 500 });
  }

  // 5) 다음 결제 스케줄 업데이트 (기존 스케줄 취소 후 새 금액으로 재등록)
  const { data: existingSub } = await supabaseAdmin
    .from("subscriptions")
    .select("portone_schedule_id")
    .eq("id", subscription.id)
    .single();

  if (existingSub?.portone_schedule_id) {
    // 기존 스케줄 취소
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
      log("기존 스케줄 취소 완료", { schedule_id: existingSub.portone_schedule_id });
    } catch (cancelErr) {
      log("기존 스케줄 취소 실패 (무시하고 계속)", cancelErr);
    }
  }

  // 새 스케줄 등록 (다음 결제일부터는 새 플랜 전체 금액)
  const nextPaymentId = `pay_${randomUUID()}`;
  const nextOrderId = `ord_${userId}_${Date.now()}`;

  await supabaseAdmin.from("payments").insert({
    user_id: userId,
    payment_id: nextPaymentId,
    order_id: nextOrderId,
    item_id: targetItem.id,
    amount_expected: Math.round(nextBillingAmount),
    currency: targetItem.currency ?? "KRW",
    status: "pending",
  });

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
          orderName: targetItem.name,
          customer: { id: billingMethod.customer_uid },
          amount: { total: Math.round(nextBillingAmount) },
          currency: targetItem.currency ?? "KRW",
        },
        timeToPay: currentPeriodEnd.toISOString(),
      }),
    }
  );

  const scheduleBodyText = await scheduleResponse.text();
  let scheduleData: Record<string, unknown> = {};
  try {
    scheduleData = scheduleBodyText ? (JSON.parse(scheduleBodyText) as Record<string, unknown>) : {};
  } catch {
    /* ignore */
  }

  if (scheduleResponse.ok) {
    const scheduleId =
      (scheduleData as { scheduleId?: string; id?: string })?.scheduleId ??
      (scheduleData as { scheduleId?: string; id?: string })?.id;

    if (scheduleId) {
      await supabaseAdmin
        .from("subscriptions")
        .update({
          portone_schedule_id: scheduleId,
          updated_at: now.toISOString(),
        })
        .eq("id", subscription.id);
    }
  } else {
    log("다음 결제 스케줄 등록 실패", {
      status: scheduleResponse.status,
      body: scheduleBodyText?.slice(0, 500),
    });
    // 스케줄 등록 실패는 치명적이지 않으므로 계속 진행
  }

  log("업그레이드 완료", {
    userId,
    fromPlan: subscription.plan_id,
    toPlan: targetPlanId,
    prorationAmount,
    paymentId,
  });

  return NextResponse.json({
    ok: true,
    message: "플랜이 업그레이드되었습니다",
    proration_amount: prorationAmount,
    payment_id: paymentId,
  });
}
