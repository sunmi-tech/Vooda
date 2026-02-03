import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

/**
 * GET /api/membership/billing-config
 * - 로그인한 사용자에게만 PortOne 빌링키 발급에 필요한 storeId, channelKey 반환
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

    return NextResponse.json({ storeId, channelKey });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
