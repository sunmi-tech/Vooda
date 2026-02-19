import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

/**
 * POST /api/user/withdraw
 * - 회원 탈퇴 처리
 * - 사용자 데이터 삭제 및 계정 비활성화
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

  try {
    // 2) 구독이 있으면 먼저 취소 처리 (필요시)
    const { data: subscription } = await supabaseAdmin
      .from("subscriptions")
      .select("id, status")
      .eq("user_id", userId)
      .maybeSingle();

    if (subscription?.status === "active") {
      // 구독 취소 처리 (필요시 빌링키도 취소)
      await supabaseAdmin
        .from("subscriptions")
        .update({ status: "cancelled" })
        .eq("user_id", userId);

      // 빌링키 취소
      await supabaseAdmin
        .from("billing_methods")
        .update({ status: "revoked" })
        .eq("user_id", userId)
        .eq("status", "active");
    }

    // 3) 사용자 관련 데이터 삭제 (CASCADE로 자동 삭제되는 것들도 있음)
    // - pages (CASCADE로 page_profile, page_social_links, page_blocks 삭제)
    // - user_saved_channels
    // - payments
    // - subscriptions
    // - billing_methods

    // 4) users 테이블에서 삭제 또는 비활성화
    // 실제 삭제 대신 deleted_at을 설정하는 것이 더 안전할 수 있음
    const { error: deleteErr } = await supabaseAdmin
      .from("users")
      .delete()
      .eq("id", userId);

    if (deleteErr) {
      console.error("USER DELETE ERROR:", deleteErr);
      return NextResponse.json(
        { error: "DELETE_FAILED", detail: deleteErr.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("WITHDRAW ERROR:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
