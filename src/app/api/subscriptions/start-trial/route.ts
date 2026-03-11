import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";
import { randomUUID } from "crypto";

type Body = {
  billingKey: string;
  customer_uid: string;
  plan_id: string;
};

const TRIAL_DAYS = 14;
const PORTONE_API_SECRET =
  process.env.PORTONE_API_SECRET && !process.env.PORTONE_API_SECRET.startsWith("whsec_")
    ? process.env.PORTONE_API_SECRET
    : process.env.PORTONE_CHANNEL_KEY ?? process.env.PORTONE_API_SECRET ?? "";

const log = (msg: string, data?: unknown) => {
  console.log(`[start-trial] ${msg}`, data ?? "");
};

/**
 * POST /api/subscriptions/start-trial
 * 무료체험 시작 API
 *
 * 1. 현재 유저 조회
 * 2. trial_used = true 확인 (이미 사용 시 거부)
 * 3. 이미 구독 중인지 확인 (active/trialing 시 거부)
 * 4. 빌링키 저장 (billing_methods)
 * 5. subscription을 trialing으로 upsert
 * 6. users.trial_used = true 저장
 * 7. 14일 뒤 첫 결제 예약 (PortOne Schedule API)
 */
export async function POST(req: Request) {
  log("POST 요청 수신");

  // 1) 인증
  const token = await getToken({
    req: req as Parameters<typeof getToken>[0]["req"],
    secret: process.env.NEXTAUTH_SECRET,
  });
  const userId = (token as { userId?: string } | null)?.userId;

  if (!userId || typeof userId !== "string") {
    return NextResponse.json(
      { error: "UNAUTHORIZED", detail: "로그인이 필요합니다" },
      { status: 401 }
    );
  }

  // 2) Body 파싱
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json(
      { error: "INVALID_JSON", detail: "요청 본문이 올바른 JSON이 아닙니다" },
      { status: 400 }
    );
  }

  const billingKey = body.billingKey?.trim();
  const customer_uid = body.customer_uid?.trim();
  const plan_id = body.plan_id?.trim();

  if (!billingKey || !customer_uid || !plan_id) {
    return NextResponse.json(
      { error: "BAD_REQUEST", detail: "billingKey, customer_uid, plan_id are required" },
      { status: 400 }
    );
  }

  // 3) trial_used 확인
  const { data: user, error: userErr } = await supabaseAdmin
    .from("users")
    .select("id, trial_used")
    .eq("id", userId)
    .single();

  if (userErr || !user) {
    log("유저 조회 실패", { userId, userErr: userErr?.message });
    return NextResponse.json(
      { error: "USER_NOT_FOUND", detail: "사용자를 찾을 수 없습니다" },
      { status: 404 }
    );
  }

  if (user.trial_used === true) {
    return NextResponse.json(
      { error: "TRIAL_ALREADY_USED", detail: "이미 무료체험을 사용하셨습니다" },
      { status: 400 }
    );
  }

  // 4) 이미 구독 중인지 확인 (active 또는 trialing)
  const { data: existingSub } = await supabaseAdmin
    .from("subscriptions")
    .select("id, status")
    .eq("user_id", userId)
    .in("status", ["active", "trialing"])
    .maybeSingle();

  if (existingSub) {
    return NextResponse.json(
      {
        error: "ALREADY_SUBSCRIBED",
        detail: "이미 구독 중입니다. 무료체험은 신규 가입자만 이용 가능합니다.",
      },
      { status: 400 }
    );
  }

  // 5) 플랜 검증
  const { data: plan, error: planErr } = await supabaseAdmin
    .from("items")
    .select("id, name, price, currency, is_active")
    .eq("id", plan_id)
    .single();

  if (planErr || !plan) {
    log("플랜 조회 실패", { plan_id, planErr: planErr?.message });
    return NextResponse.json(
      { error: "PLAN_NOT_FOUND", detail: "플랜을 찾을 수 없습니다" },
      { status: 404 }
    );
  }
  if (!plan.is_active) {
    return NextResponse.json(
      { error: "PLAN_INACTIVE", detail: "해당 플랜은 현재 구독할 수 없습니다" },
      { status: 400 }
    );
  }

  // 6) 기존 active 빌링메서드 revoke
  await supabaseAdmin
    .from("billing_methods")
    .update({ status: "revoked" })
    .eq("user_id", userId)
    .eq("status", "active");

  // 7) billing_methods 저장
  const { data: bm, error: insertErr } = await supabaseAdmin
    .from("billing_methods")
    .insert({
      user_id: userId,
      customer_uid,
      billing_key: billingKey,
      pg_provider: "nhn_kcp",
      status: "active",
    })
    .select("id")
    .single();

  if (insertErr) {
    log("billing_methods insert 실패", insertErr);
    return NextResponse.json(
      { error: "DB_INSERT_FAILED", detail: insertErr.message },
      { status: 500 }
    );
  }

  const now = new Date();
  const trialEndDate = new Date(now);
  trialEndDate.setDate(trialEndDate.getDate() + TRIAL_DAYS);

  // 8) subscription을 trialing으로 upsert
  const { error: subErr } = await supabaseAdmin.from("subscriptions").upsert(
    {
      user_id: userId,
      plan_id: plan_id,
      status: "trialing",
      current_period_start: now.toISOString(),
      current_period_end: trialEndDate.toISOString(),
      billing_method_id: bm.id,
      next_billing_at: trialEndDate.toISOString(),
      last_payment_id: null,
      last_paid_at: null,
      cancel_at_period_end: false,
      failed_attempts: 0,
      updated_at: now.toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (subErr) {
    log("subscriptions upsert 실패", subErr);
    return NextResponse.json(
      { error: "SUBSCRIPTION_UPSERT_FAILED", detail: subErr.message },
      { status: 500 }
    );
  }

  // 9) users.trial_used = true 저장
  const { error: userUpdateErr } = await supabaseAdmin
    .from("users")
    .update({ trial_used: true, updated_at: now.toISOString() })
    .eq("id", userId);

  if (userUpdateErr) {
    log("users trial_used 업데이트 실패", userUpdateErr);
    // subscription은 이미 생성됐으므로 롤백은 복잡. 로그만 남기고 진행
    // 필요 시 trial_used 업데이트 재시도 로직 추가
  }

  // 10) 14일 뒤 첫 결제 예약 (payments row + PortOne Schedule)
  const paymentId = `pay_${randomUUID()}`;
  const orderId = `ord_${userId}_${Date.now()}`;

  await supabaseAdmin.from("payments").insert({
    user_id: userId,
    payment_id: paymentId,
    order_id: orderId,
    item_id: plan_id,
    amount_expected: plan.price,
    currency: plan.currency ?? "KRW",
    status: "pending",
  });

  const firstPaymentTime = trialEndDate.toISOString();
  const scheduleBody = {
    payment: {
      billingKey,
      orderName: plan.name,
      customer: { id: customer_uid },
      amount: { total: plan.price },
      currency: plan.currency ?? "KRW",
    },
    timeToPay: firstPaymentTime,
  };

  log("PortOne Schedule API 요청 (14일 후)", {
    paymentId,
    plan: plan.name,
    amount: plan.price,
    firstPaymentTime,
  });

  const scheduleResponse = await fetch(
    `https://api.portone.io/payments/${encodeURIComponent(paymentId)}/schedule`,
    {
      method: "POST",
      headers: {
        Authorization: `PortOne ${PORTONE_API_SECRET}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(scheduleBody),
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
    log("PortOne 결제 스케줄 요청 실패", {
      status: scheduleResponse.status,
      body: scheduleBodyText?.slice(0, 500),
    });
    return NextResponse.json(
      {
        error: "PORTONE_SCHEDULE_FAILED",
        detail:
          (scheduleData as { message?: string })?.message ??
          scheduleBodyText ??
          "14일 후 결제 예약에 실패했습니다",
      },
      { status: 502 }
    );
  }

  const scheduleId = (scheduleData as { scheduleId?: string; id?: string })?.scheduleId ?? (scheduleData as { scheduleId?: string; id?: string })?.id;
  if (scheduleId) {
    await supabaseAdmin
      .from("subscriptions")
      .update({
        portone_schedule_id: scheduleId,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);
  }

  log("무료체험 시작 완료", {
    user_id: userId,
    plan_id,
    trial_end: trialEndDate.toISOString(),
    payment_id: paymentId,
  });

  return NextResponse.json({
    ok: true,
    trial_end: trialEndDate.toISOString(),
    payment_id: paymentId,
  });
}
