import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { PortOneClient } from "@portone/server-sdk";
import { supabaseAdmin } from "@/libs/supabase-admin";

const PORTONE_API_SECRET = process.env.PORTONE_API_SECRET!;

type Body = {
  payment_id: string;
  reason?: string;
};

/**
 * POST /api/membership/payment/cancel
 * - 결제 취소 API
 * - PortOne API로 결제 취소 요청 후 DB 상태 업데이트
 */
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

  const payment_id = body.payment_id?.trim();
  const reason = body.reason?.trim() || "고객 요청";

  if (!payment_id) {
    return NextResponse.json(
      { error: "BAD_REQUEST", detail: "payment_id is required" },
      { status: 400 }
    );
  }

  // 3) DB에서 결제 정보 조회 (본인 결제만 취소 가능)
  const { data: payment, error: paymentErr } = await supabaseAdmin
    .from("payments")
    .select("payment_id, status, user_id")
    .eq("payment_id", payment_id)
    .eq("user_id", userId)
    .single();

  if (paymentErr || !payment) {
    return NextResponse.json({ error: "PAYMENT_NOT_FOUND" }, { status: 404 });
  }

  // 4) 결제 상태 확인 (paid 상태만 취소 가능)
  if (payment.status !== "paid") {
    return NextResponse.json(
      { error: "INVALID_STATUS", detail: `결제 상태가 'paid'가 아닙니다. 현재 상태: ${payment.status}` },
      { status: 400 }
    );
  }

  // 5) PortOne API로 결제 취소 요청
  let cancelResponse;
  try {
    const portone = PortOneClient({ secret: PORTONE_API_SECRET });
    cancelResponse = await portone.payment.cancelPayment({
      paymentId: payment_id,
      reason: reason,
    });
  } catch (error) {
    console.error("PortOne cancelPayment error:", error);
    const errorMessage = error instanceof Error ? error.message : "결제 취소에 실패했습니다";
    return NextResponse.json(
      { error: "CANCEL_FAILED", detail: errorMessage },
      { status: 500 }
    );
  }

  // 6) 취소 결과 처리
  const cancellation = cancelResponse.cancellation;
  
  // cancellation이 없는 경우 또는 예상치 못한 형태인 경우
  if (!cancellation || typeof cancellation.status !== "string") {
    console.error("취소 응답 형식 오류:", cancellation);
    return NextResponse.json(
      { error: "CANCEL_FAILED", detail: "취소 응답 형식이 올바르지 않습니다" },
      { status: 500 }
    );
  }

  const cancellationStatus = String(cancellation.status);

  if (cancellationStatus === "FAILED") {
    console.error("취소 실패");
    return NextResponse.json(
      { error: "CANCEL_FAILED", detail: "결제 취소에 실패했습니다" },
      { status: 500 }
    );
  }

  if (cancellationStatus === "REQUESTED") {
    // 취소 요청 완료 (비동기 처리 중)
    // DB는 웹훅에서 최종 처리되지만, 사용자에게는 요청 완료 응답
    return NextResponse.json({
      ok: true,
      message: "취소 요청이 완료되었습니다",
      status: "requested",
    });
  }

  if (cancellationStatus === "SUCCEEDED") {
    // 취소 완료 - DB 즉시 업데이트
    await supabaseAdmin
      .from("payments")
      .update({
        status: "cancelled",
        updated_at: new Date().toISOString(),
      })
      .eq("payment_id", payment_id);

    // 구독 비활성화
    const now = new Date();
    await supabaseAdmin
      .from("subscriptions")
      .update({
        status: "cancelled",
        canceled_at: now.toISOString(),
        ended_at: now.toISOString(),
        updated_at: now.toISOString(),
      })
      .eq("user_id", userId)
      .eq("status", "active");

    return NextResponse.json({ ok: true, message: "결제가 취소되었습니다" });
  }

  // 예상치 못한 상태
  console.warn(`알 수 없는 취소 상태: ${String(cancellationStatus)}`);
  return NextResponse.json(
    { error: "UNKNOWN_STATUS", detail: `알 수 없는 취소 상태: ${String(cancellationStatus)}` },
    { status: 500 }
  );
}

// 부분취소하는 방법
// import { PaymentClient } from "@portone/server-sdk";

// const paymentClient = new PaymentClient({
//   secret: "your-api-secret",
// });

// // ... 생략 ...

// try {
//   const response = await paymentClient.cancelPayment({
//     paymentId: "payment-id",
//     reason: "고객 요청",
//     currentCancellableAmount: 10000, // 검증용 잔액 값
//     amount: 3000, // 취소할 금액
//   });
//   console.log(response);
// } catch (error) {
//   console.error(error);
// }