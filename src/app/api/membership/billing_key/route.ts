import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";
import { randomUUID } from "crypto";

type Body = {
    billingKey: string;
    customer_uid: string;
    plan_id: string; // ✅ 추가
};

const PORTONE_API_SECRET = process.env.PORTONE_API_SECRET!;

const log = (msg: string, data?: unknown) => {
    console.error(`[billing_key] ${msg}`, data ?? "");
};

export async function POST(req: Request) {
    log("POST 요청 수신");

    // 1) 인증(NextAuth)
    const token = await getToken({
        req: req as Parameters<typeof getToken>[0]["req"],
        secret: process.env.NEXTAUTH_SECRET,
    });
    const userId = (token as { userId?: string } | null)?.userId;

    if (!userId || typeof userId !== "string") {
        log("인증 실패: userId 없음", { token: token ? "있음" : "없음" });
        return NextResponse.json({ error: "UNAUTHORIZED", detail: "로그인이 필요합니다" }, { status: 401 });
    }

    // 2) Body 파싱/검증
    let body: Body;
    try {
        body = (await req.json()) as Body;
    } catch (e) {
        log("JSON 파싱 실패", e);
        return NextResponse.json({ error: "INVALID_JSON", detail: "요청 본문이 올바른 JSON이 아닙니다" }, { status: 400 });
    }

    const billingKey = body.billingKey?.trim();
    const customer_uid = body.customer_uid?.trim();
    const plan_id = body.plan_id?.trim();

    if (!billingKey || !customer_uid || !plan_id) {
        log("필수 파라미터 누락", { billingKey: !!billingKey, customer_uid: !!customer_uid, plan_id });
        return NextResponse.json(
            { error: "BAD_REQUEST", detail: "billingKey, customer_uid, plan_id are required" },
            { status: 400 }
        );
    }

    // 3) 플랜 검증/가격 산정 (프론트 가격 신뢰 금지)
    const { data: plan, error: planErr } = await supabaseAdmin
        .from("items")
        .select("id,name,price,currency,is_active")
        .eq("id", plan_id)
        .single();

    if (planErr || !plan) {
        log("플랜 조회 실패", { plan_id, planErr: planErr?.message });
        return NextResponse.json({ error: "Plan not found", detail: planErr?.message ?? "플랜을 찾을 수 없습니다" }, { status: 404 });
    }
    if (!plan.is_active) {
        log("비활성 플랜", { plan_id });
        return NextResponse.json({ error: "Plan is not active", detail: "해당 플랜은 현재 구독할 수 없습니다" }, { status: 400 });
    }

    // 4) 기존 active revoke
    const { error: revokeErr } = await supabaseAdmin
        .from("billing_methods")
        .update({ status: "revoked" })
        .eq("user_id", userId)
        .eq("status", "active");

    if (revokeErr) {
        log("기존 빌링메서드 revoke 실패", revokeErr);
        return NextResponse.json({ error: "DB_REVOKE_FAILED", detail: revokeErr.message }, { status: 500 });
    }

    // 5) billing_methods 저장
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
        return NextResponse.json({ error: "DB_INSERT_FAILED", detail: insertErr.message }, { status: 500 });
    }

    // 6) ✅ 저장 직후 "첫 결제" 청구
    // paymentId는 네 서비스에서 채번 (중복 방지 위해 UUID 권장)
    const paymentId = `pay_${randomUUID()}`;

    // (선택) order_id도 내부에서 생성/저장하면 좋아서 같이 생성
    const orderId = `ord_${userId}_${Date.now()}`;

    // 결제 시도 row 먼저 pending으로 남겨두면 운영이 편함(실패/타임아웃 대비)
    await supabaseAdmin.from("payments").insert({
        user_id: userId,
        payment_id: paymentId,
        order_id: orderId,
        item_id: plan_id,
        amount_expected: plan.price,
        currency: plan.currency,
        status: "pending",
    });

    // 첫 결제는 즉시 실행 - timeToPay는 NOT_PAST 규칙으로 인해 5초 후로 설정
    const now = new Date();
    const firstPaymentTime = new Date(now.getTime() + 5 * 1000).toISOString();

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
    log("PortOne Schedule API 요청", { paymentId, plan: plan.name, amount: plan.price, currency: plan.currency });

    // PortOne 정기결제 스케줄 API 호출 (첫 결제는 즉시 실행) - await로 응답 확인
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
        // ignore parse error
    }

    if (!scheduleResponse.ok) {
        log("PortOne 결제 스케줄 요청 실패", {
            status: scheduleResponse.status,
            statusText: scheduleResponse.statusText,
            body: scheduleBodyText?.slice(0, 500),
        });
        return NextResponse.json(
            {
                error: "PORTONE_SCHEDULE_FAILED",
                detail: (scheduleData as { message?: string })?.message ?? scheduleBodyText ?? "결제 예약에 실패했습니다",
            },
            { status: 502 }
        );
    }

    log("빌링키 저장 및 첫 결제 스케줄 요청 완료", { billing_method_id: bm.id, payment_id: paymentId });
    return NextResponse.json({
        ok: true,
        billing_method_id: bm.id,
        payment_id: paymentId,
    });
}
