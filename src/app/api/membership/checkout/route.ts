import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/libs/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function randomId() {
  return [...crypto.getRandomValues(new Uint32Array(2))]
    .map((w) => w.toString(16).padStart(8, "0"))
    .join("");
}

export async function POST(req: Request) {
  if (!process.env.PORTONE_STORE_ID || !process.env.PORTONE_CHANNEL_KEY) {
    return NextResponse.json({ error: "Missing PortOne env vars" }, { status: 500 });
  }

  const body = await req.json().catch(() => null);
  const planId = body?.planId;
  if (typeof planId !== "string" || planId.length < 1) {
    return NextResponse.json({ error: "Invalid planId" }, { status: 400 });
  }

  // 1) 서버 기준 플랜 조회
  const { data: plan, error: planErr } = await supabaseAdmin
    .from("items")
    .select("id,name,price,currency,is_active")
    .eq("id", planId)
    .single();

  if (planErr || !plan) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }
  if (!plan.is_active) {
    return NextResponse.json({ error: "Plan is not active" }, { status: 400 });
  }

  // 2) 결제 식별자 생성
  const paymentId = randomId();

  // 3) payments에 PENDING 생성 (서버 재시작/중복호출 대비)
  const { error: payErr } = await supabaseAdmin.from("payments").insert({
    payment_id: paymentId,
    item_id: plan.id,
    amount_expected: plan.price,
    currency: plan.currency,
    status: "PENDING",
  });

  if (payErr) {
    return NextResponse.json({ error: payErr.message }, { status: 500 });
  }

  // 4) 프론트가 결제창에 넣을 값 반환
  return NextResponse.json({
    paymentId,
    orderName: plan.name,
    totalAmount: plan.price,
    currency: plan.currency,
    // 결제 검증에 사용할 최소 customData (문자열로 저장되는 경우가 많아 stringify 권장)
    customData: JSON.stringify({ item: plan.id }),
    storeId: process.env.PORTONE_STORE_ID,
    channelKey: process.env.PORTONE_CHANNEL_KEY,
  });
}
