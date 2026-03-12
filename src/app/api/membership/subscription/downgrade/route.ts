import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

type Body = {
  plan_id: string; // items 테이블의 id
};

const PORTONE_API_SECRET = process.env.PORTONE_API_SECRET!;

const log = (msg: string, data?: unknown) => {
  console.log(`[subscription-downgrade] ${msg}`, data ?? "");
};

/**
 * POST /api/membership/subscription/downgrade
 * 플랜 다운그레이드 API (다음 결제일부터 적용)
 * 
 * 1. 로그인 사용자 확인
 * 2. 현재 active subscription 조회
 * 3. 현재 plan / target plan 가격 조회
 * 4. target plan이 하위 플랜인지 검증
 * 5. 다음 결제 스케줄 취소
 * 6. 새 플랜으로 다음 결제 스케줄 재등록
 * 7. subscriptions 테이블에 다운그레이드 예정 정보 저장
 * 8. 응답 반환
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
    .select("id, plan_id, status, current_period_end, billing_method_id, portone_schedule_id")
    .eq("user_id", userId)
    .in("status", ["active", "trialing"])
    .maybeSingle();

  if (subErr) {
    log("구독 조회 실패", { userId, subErr: subErr.message });
    return NextResponse.json({ error: "DB_ERROR", detail: subErr.message }, { status: 500 });
  }

  if (!subscription) {
    return NextResponse.json(
      { error: "NO_ACTIVE_SUBSCRIPTION", detail: "활성 구독이 없습니다" },
      { status: 400 }
    );
  }

  // 4) 현재 플랜 정보 조회 (items 테이블)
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

  // 같은 플랜으로 다운그레이드 시도 방지
  if (currentItem.id === targetItem.id || currentItem.plan_id === targetItem.plan_id) {
    return NextResponse.json({ error: "SAME_PLAN", detail: "이미 같은 플랜을 사용 중입니다" }, { status: 400 });
  }

  // 6) 타겟 플랜이 하위 플랜인지 검증 (가격 비교)
  if (targetItem.price >= currentItem.price) {
    return NextResponse.json(
      { error: "NOT_DOWNGRADE", detail: "하위 플랜으로만 다운그레이드할 수 있습니다. 업그레이드는 업그레이드 기능을 사용해주세요." },
      { status: 400 }
    );
  }

  // 7) 타겟 플랜의 plans 테이블 id 찾기
  let actualPlanId: string;
  if (targetItem.plan_id) {
    actualPlanId = targetItem.plan_id;
  } else {
    // items.id가 plans.id와 동일한지 확인
    const { data: planCheck } = await supabaseAdmin
      .from("plans")
      .select("id")
      .eq("id", targetItem.id)
      .maybeSingle();

    if (planCheck) {
      actualPlanId = targetItem.id;
    } else {
      return NextResponse.json({ error: "PLAN_NOT_FOUND", detail: "플랜을 찾을 수 없습니다" }, { status: 404 });
    }
  }

  // 8) billing_method 조회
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
      { error: "NO_BILLING_METHOD", detail: "결제 수단이 등록되어 있지 않습니다" },
      { status: 400 }
    );
  }

  const now = new Date();
  const currentPeriodEnd = new Date(subscription.current_period_end);

  // 9) 기존 결제 스케줄 취소
  if (subscription.portone_schedule_id) {
    try {
      await fetch(
        `https://api.portone.io/schedules/${encodeURIComponent(subscription.portone_schedule_id)}/cancel`,
        {
          method: "POST",
          headers: {
            Authorization: `PortOne ${PORTONE_API_SECRET}`,
            "Content-Type": "application/json",
          },
        }
      );
      log("기존 스케줄 취소 완료", { schedule_id: subscription.portone_schedule_id });
    } catch (cancelErr) {
      log("기존 스케줄 취소 실패 (무시하고 계속)", cancelErr);
    }
  }

  // 10) 새 플랜으로 다음 결제 스케줄 등록
  const { randomUUID } = await import("crypto");
  const nextPaymentId = `pay_${randomUUID()}`;
  const nextOrderId = `ord_${userId}_${Date.now()}`;

  // payments 테이블에 다음 결제 예약 기록
  await supabaseAdmin.from("payments").insert({
    user_id: userId,
    payment_id: nextPaymentId,
    order_id: nextOrderId,
    item_id: targetItem.id,
    amount_expected: Math.round(targetItem.price),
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
          amount: { total: Math.round(targetItem.price) },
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

  if (!scheduleResponse.ok) {
    log("다음 결제 스케줄 등록 실패", {
      status: scheduleResponse.status,
      body: scheduleBodyText?.slice(0, 500),
    });
    return NextResponse.json(
      {
        error: "SCHEDULE_FAILED",
        detail: (scheduleData as { message?: string })?.message ?? scheduleBodyText ?? "다음 결제 스케줄 등록에 실패했습니다",
      },
      { status: 502 }
    );
  }

  const scheduleId =
    (scheduleData as { scheduleId?: string; id?: string })?.scheduleId ??
    (scheduleData as { scheduleId?: string; id?: string })?.id;

  // 11) subscriptions 업데이트 (다음 결제일부터 새 플랜 적용)
  // 주의: plan_id는 아직 변경하지 않음. 다음 결제일(webhook)에서 변경됨
  // 다운그레이드 예정 정보를 저장하기 위해 별도 컬럼이 필요하지만,
  // 현재는 다음 결제 스케줄의 item_id로 판단할 수 있음
  const { error: updateErr } = await supabaseAdmin
    .from("subscriptions")
    .update({
      portone_schedule_id: scheduleId ?? null,
      updated_at: now.toISOString(),
      // 다운그레이드 예정임을 표시하기 위해 메타데이터나 별도 컬럼 필요
      // 현재는 다음 결제일의 payments.item_id로 판단 가능
    })
    .eq("id", subscription.id);

  if (updateErr) {
    log("subscriptions 업데이트 실패", updateErr);
    return NextResponse.json({ error: "DB_ERROR", detail: updateErr.message }, { status: 500 });
  }

  log("다운그레이드 예약 완료", {
    userId,
    fromPlan: subscription.plan_id,
    toPlan: actualPlanId,
    effectiveDate: currentPeriodEnd.toISOString(),
  });

  return NextResponse.json({
    ok: true,
    message: `다운그레이드가 예약되었습니다. ${currentPeriodEnd.toLocaleDateString("ko-KR")}부터 ${targetItem.name} 플랜이 적용됩니다.`,
    effective_date: currentPeriodEnd.toISOString(),
    new_plan_name: targetItem.name,
  });
}
