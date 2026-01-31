import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/libs/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/payment/complete
 * - 결제창 완료 후 클라이언트에서 호출
 * - payments 테이블 status를 PAID로 업데이트
 *
 * TODO: 실제 서비스에서는 PortOne 서버 API로 결제 검증 후 업데이트 권장
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const paymentId = body?.paymentId;
  if (typeof paymentId !== "string" || paymentId.length < 1) {
    return NextResponse.json({ error: "Invalid paymentId" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("payments")
    .update({ status: "PAID" })
    .eq("payment_id", paymentId)
    .eq("status", "PENDING")
    .select("id")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Payment not found or already processed" },
      { status: 404 },
    );
  }

  return NextResponse.json({ success: true });
}
