import { NextResponse } from "next/server";

/**
 * 클라이언트 에러를 서버 터미널에 로깅 (개발용)
 * 개발자도구 없이 터미널에서 에러 확인 가능
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { step, message, data } = body as { step?: string; message?: string; data?: unknown };
    console.error("[결제 클라이언트 에러]", { step, message, data });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
