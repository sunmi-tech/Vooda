import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

type Body = {
    billingKey: string;
    customer_uid: string;
    // (선택) 카드 표시용 메타
    // card_brand?: string | null;
    // card_last4?: string | null;
    // card_expiry?: string | null;
};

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

    if (!billingKey || !customer_uid) {
        return NextResponse.json(
            { error: "BAD_REQUEST", detail: "billingKey and customer_uid are required" },
            { status: 400 }
        );
    }

    // 3) (권장) 여기서 PortOne REST API로 billingKey 유효성 검증 추가
    // - billingKey가 실제로 발급된 건지, customer_uid가 맞는지 확인
    // - 검증 실패 시 400/401 처리

    // 4) 저장 정책: 유저당 active 1개 유지 (기존 active는 revoked)
    const { error: revokeErr } = await supabaseAdmin
        .from("billing_methods")
        .update({ status: "revoked" })
        .eq("user_id", userId)
        .eq("status", "active");

    if (revokeErr) {
        return NextResponse.json(
            { error: "DB_REVOKE_FAILED", detail: revokeErr.message },
            { status: 500 }
        );
    }

    const { data, error: insertErr } = await supabaseAdmin
        .from("billing_methods")
        .insert({
            user_id: userId,
            customer_uid,
            billing_key: billingKey,
            pg_provider: "nhn_kcp",
            status: "active",
            // card_brand: body.card_brand ?? null,
            // card_last4: body.card_last4 ?? null,
            // card_expiry: body.card_expiry ?? null,
        })
        .select("id")
        .single();

    if (insertErr) {
        return NextResponse.json(
            { error: "DB_INSERT_FAILED", detail: insertErr.message },
            { status: 500 }
        );
    }

    return NextResponse.json({ ok: true, billing_method_id: data.id });
}
