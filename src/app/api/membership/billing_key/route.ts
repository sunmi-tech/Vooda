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

export async function POST(req: Request) {
    // 1) 인증(NextAuth)
    const token = await getToken({
        req: req as Parameters<typeof getToken>[0]["req"],
        secret: process.env.NEXTAUTH_SECRET,
    });
    const userId = (token as { userId?: string } | null)?.userId;

    if (!userId || typeof userId !== "string") {
        return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    // 2) Body 파싱/검증
    let body: Body;
    try {
        body = (await req.json()) as Body;
    } catch {
        return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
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

    // 3) 플랜 검증/가격 산정 (프론트 가격 신뢰 금지)
    const { data: plan, error: planErr } = await supabaseAdmin
        .from("items")
        .select("id,name,price,currency,is_active")
        .eq("id", plan_id)
        .single();

    if (planErr || !plan) {
        return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }
    if (!plan.is_active) {
        return NextResponse.json({ error: "Plan is not active" }, { status: 400 });
    }

    // 4) 기존 active revoke
    const { error: revokeErr } = await supabaseAdmin
        .from("billing_methods")
        .update({ status: "revoked" })
        .eq("user_id", userId)
        .eq("status", "active");

    if (revokeErr) {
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
        amount_expected: plan.price,
        currency: plan.currency,
        status: "pending",
    });

    const portoneRes = await fetch(
        `https://api.portone.io/payments/${encodeURIComponent(paymentId)}/billing-key`,
        {
            method: "POST",
            headers: {
                Authorization: `PortOne ${PORTONE_API_SECRET}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                billingKey,
                orderName: plan.name,
                customer: { id: customer_uid },
                amount: { total: plan.price },
                currency: plan.currency,
            }),
        }
    );

    const portoneJson = await portoneRes.json().catch(() => ({}));

    if (!portoneRes.ok) {
        // 결제 실패 기록
        await supabaseAdmin
            .from("payments")
            .update({
                status: "failed",
                raw: portoneJson,
            })
            .eq("payment_id", paymentId);

        return NextResponse.json(
            { error: "PAYMENT_FAILED", detail: portoneJson },
            { status: 400 }
        );
    }

    // 결제 성공 기록
    await supabaseAdmin
        .from("payments")
        .update({
            status: "paid",
            raw: portoneJson,
            paid_at: new Date().toISOString(),
        })
        .eq("payment_id", paymentId);

    // 결제 성공 이후 구독 활성화 (월간 +1개월)
    const now = new Date();
    const periodStart = now.toISOString();

    const periodEnd = new Date(now);
    // JS에서 1개월 더하기(말일 이슈가 싫으면 서버/DB에서 interval로 계산하는 방식도 가능)
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const { error: subErr } = await supabaseAdmin
        .from("subscriptions")
        .upsert(
            {
                user_id: userId,
                plan_id, // 프론트에서 받은 plan_id
                status: "active",
                current_period_start: periodStart,
                current_period_end: periodEnd.toISOString(),
                updated_at: new Date().toISOString(),
                // created_at은 insert 시 default now()로 들어가면 굳이 안 넣어도 됨
            },
            { onConflict: "user_id" }
        );

    if (subErr) {
        // 결제는 성공했는데 구독 저장이 실패한 경우라서 운영상 치명적
        // 최소한 로그/알람 대상. 응답은 500으로 반환 권장.
        return NextResponse.json(
            { error: "SUBSCRIPTION_UPSERT_FAILED", detail: subErr.message, payment_id: paymentId },
            { status: 500 }
        );
    }

    return NextResponse.json({
        ok: true,
        billing_method_id: bm.id,
        payment_id: paymentId,
        plan_id,
    });
}
