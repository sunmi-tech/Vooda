import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

/**
 * GET /api/user/withdraw-status
 * - 회원 탈퇴 상태 조회
 * - deleted_at 정보 반환
 */
export async function GET(req: Request) {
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
    console.log("Checking withdraw status for userId:", userId);
    
    // 2) 사용자 정보 조회 - 모든 컬럼 선택 후 deleted_at 추출
    const { data: user, error: userErr } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    console.log("User query result:", { 
      user: user ? { id: user.id, deleted_at: (user as any).deleted_at } : null, 
      error: userErr 
    });

    if (userErr) {
      console.error("DB ERROR:", userErr);
      // 컬럼이 없다는 에러인 경우 기본값 반환
      if (userErr.code === "42703" || userErr.message?.includes("does not exist")) {
        console.log("deleted_at column does not exist, returning default");
        return NextResponse.json({
          deleted_at: null,
          is_pending_deletion: false,
          days_remaining: null,
        });
      }
      // 다른 에러는 그대로 반환
      return NextResponse.json({
        deleted_at: null,
        is_pending_deletion: false,
        days_remaining: null,
      });
    }

    if (!user) {
      console.log("User not found for userId:", userId);
      return NextResponse.json({ error: "USER_NOT_FOUND" }, { status: 404 });
    }

    // deleted_at 추출 (타입 안전하게)
    const deletedAtValue = (user as any)?.deleted_at;
    console.log("Found user deleted_at:", deletedAtValue);

    // deleted_at이 없거나 null인 경우 처리
    const deletedAt = deletedAtValue ? new Date(deletedAtValue) : null;
    const now = new Date();
    const isPendingDeletion = deletedAt !== null && now < deletedAt;
    const daysRemaining = deletedAt && isPendingDeletion 
      ? Math.ceil((deletedAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      : null;

    const result = {
      deleted_at: deletedAtValue || null,
      is_pending_deletion: isPendingDeletion,
      days_remaining: daysRemaining,
    };

    console.log("Withdraw status result:", result);
    return NextResponse.json(result);
  } catch (error) {
    console.error("WITHDRAW STATUS ERROR:", error);
    // 에러 발생 시 기본값 반환
    return NextResponse.json({
      deleted_at: null,
      is_pending_deletion: false,
      days_remaining: null,
    });
  }
}
