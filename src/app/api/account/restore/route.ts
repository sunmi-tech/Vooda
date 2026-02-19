import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth-options";
import { supabaseAdmin } from "@/libs/supabase-admin";

/**
 * POST /api/account/restore
 * - 탈퇴 진행중인 계정 복구 (5일 내만 가능)
 * - deleted_at, restore_until, rejoin_block_until, purge_at을 null로 업데이트
 */
export async function POST() {
  const session = await getServerSession(authOptions);
  const userId = (session as any)?.userId;

  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1) 현재 사용자 정보 조회
    const { data: user, error: fetchError } = await supabaseAdmin
      .from("users")
      .select("deleted_at, restore_until")
      .eq("id", userId)
      .single();

    if (fetchError) {
      return NextResponse.json({ message: fetchError.message }, { status: 500 });
    }

    if (!user?.deleted_at) {
      return NextResponse.json({ message: "탈퇴 진행중인 계정이 아닙니다." }, { status: 400 });
    }

    // 2) 복구 가능 기간 체크 (5일 내만)
    const now = new Date();
    const restoreUntil = user.restore_until ? new Date(user.restore_until) : null;

    if (!restoreUntil || now > restoreUntil) {
      return NextResponse.json(
        { message: "복구 가능 기간이 지났습니다. (탈퇴 후 5일 이내만 복구 가능)" },
        { status: 400 }
      );
    }

    // 3) 복구 처리: deleted_at, restore_until, rejoin_block_until, purge_at을 null로 업데이트
    const { error: updateError } = await supabaseAdmin
      .from("users")
      .update({
        deleted_at: null,
        restore_until: null,
        rejoin_block_until: null,
        purge_at: null,
        updated_at: now.toISOString(),
      })
      .eq("id", userId);

    if (updateError) {
      return NextResponse.json({ message: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, message: "계정이 복구되었습니다." });
  } catch (error) {
    console.error("Restore error:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "복구 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
