import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

/**
 * POST /api/user/restore
 * - 회원 탈퇴 복구 처리
 * - deleted_at을 null로 설정하여 계정 복구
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
    // 2) 사용자 정보 확인
    const { data: user, error: userErr } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (userErr) {
      console.error("RESTORE DB ERROR:", userErr);
      return NextResponse.json(
        { error: "DB_ERROR", detail: userErr.message },
        { status: 500 }
      );
    }

    if (!user) {
      return NextResponse.json({ error: "USER_NOT_FOUND" }, { status: 404 });
    }

    // 3) deleted_at 추출
    const deletedAtValue = (user as any)?.deleted_at;
    
    // deleted_at이 없으면 복구할 필요 없음
    if (!deletedAtValue) {
      return NextResponse.json({ ok: true, message: "이미 활성화된 계정입니다." });
    }

    // 4) deleted_at이 지났는지 확인 (7일이 지났으면 복구 불가)
    const deletedAt = new Date(deletedAtValue);
    const now = new Date();
    if (now > deletedAt) {
      return NextResponse.json(
        { error: "RESTORE_EXPIRED", message: "복구 기간이 지났습니다." },
        { status: 400 }
      );
    }

    // 5) deleted_at을 null로 설정하여 복구
    const { error: updateErr } = await supabaseAdmin
      .from("users")
      .update({ deleted_at: null })
      .eq("id", userId);

    if (updateErr) {
      console.error("USER RESTORE ERROR:", updateErr);
      return NextResponse.json(
        { error: "UPDATE_FAILED", detail: updateErr.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      ok: true,
      message: "계정이 복구되었습니다."
    });
  } catch (error) {
    console.error("RESTORE ERROR:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
