import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

/**
 * GET /api/membership/billing-config?plan_id=xxx
 * - 로그인한 사용자에게만 PortOne 빌링키 발급에 필요한 storeId, channelKey 반환
 * - plan_id가 제공되면 해당 플랜의 offer_period도 함께 반환
 * - env는 서버에만 두고 클라이언트 번들에 노출하지 않음
 */
export async function GET(req: Request) {
  try {
    const token = await getToken({
      req: req as Parameters<typeof getToken>[0]["req"],
      secret: process.env.NEXTAUTH_SECRET,
    });
    const userId = (token as { userId?: string } | null)?.userId;
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    const storeId = process.env.PORTONE_STORE_ID;
    const channelKey = process.env.PORTONE_CHANNEL_KEY;
    if (!storeId || !channelKey) {
      return NextResponse.json(
        { error: "BILLING_NOT_CONFIGURED", message: "결제 설정이 되어 있지 않습니다." },
        { status: 503 }
      );
    }

    // 빌링키 발급 시 필요한 추가 파라미터들 (선택적)
    // issueId는 클라이언트에서 매번 고유하게 생성하므로 서버에서 제공하지 않음
    // issueName: 결제창 제목 접두사 (선택, 예: "Vooda" → "Vooda - 프로 플랜")
    const issueName = process.env.PORTONE_ISSUE_NAME;

    // plan_id가 제공되면 해당 플랜의 offer_period 조회
    const { searchParams } = new URL(req.url);
    const planId = searchParams.get("plan_id");
    let offerPeriod: number | undefined = undefined;

    if (planId) {
      const { data: plan, error: planErr } = await supabaseAdmin
        .from("items")
        .select("offer_period")
        .eq("id", planId)
        .maybeSingle();

      if (!planErr && plan?.offer_period !== null && plan?.offer_period !== undefined) {
        offerPeriod = plan.offer_period;
      }
    }

    // plan_id가 없거나 offer_period가 없으면 환경변수에서 가져오기 (fallback)
    if (offerPeriod === undefined) {
      const envOfferPeriod = process.env.PORTONE_OFFER_PERIOD;
      if (envOfferPeriod) {
        offerPeriod = parseInt(envOfferPeriod, 10);
      }
    }

    return NextResponse.json({ 
      storeId, 
      channelKey,
      ...(issueName && { issueName }),
      ...(offerPeriod !== undefined && { offerPeriod }),
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
