import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

/**
 * POST /api/user/withdraw
 * - 회원 탈퇴 요청 처리
 * - deleted_at을 7일 후로 설정 (7일 동안 복구 가능)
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
    // 2) 구독이 있으면 먼저 취소 처리
    const { data: subscription } = await supabaseAdmin
      .from("subscriptions")
      .select("id, status")
      .eq("user_id", userId)
      .maybeSingle();

    if (subscription?.status === "active") {
      // 구독 취소 처리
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

    // 3) deleted_at을 7일 후로 설정
    const deletedAt = new Date();
    deletedAt.setDate(deletedAt.getDate() + 7);
    const deletedAtISO = deletedAt.toISOString();

    console.log("Setting deleted_at:", deletedAtISO, "for user:", userId);

    const { data: updatedUser, error: updateErr } = await supabaseAdmin
      .from("users")
      .update({ deleted_at: deletedAtISO })
      .eq("id", userId)
      .select("*")
      .single();

    if (updateErr) {
      console.error("USER WITHDRAW ERROR:", updateErr);
      return NextResponse.json(
        { error: "UPDATE_FAILED", detail: updateErr.message },
        { status: 500 }
      );
    }

    console.log("Updated user deleted_at:", (updatedUser as any)?.deleted_at);

    return NextResponse.json({ 
      ok: true,
      deleted_at: deletedAtISO,
      message: "탈퇴 요청이 완료되었습니다. 7일 내에 복구할 수 있습니다."
    });
  } catch (error) {
    console.error("WITHDRAW ERROR:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
