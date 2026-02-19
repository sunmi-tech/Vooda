import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth-options";
import { supabaseAdmin } from "@/libs/supabase-admin";

export async function POST() {
  const session = await getServerSession(authOptions);
  const userId = (session as any)?.userId;

  if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const now = new Date();
  const restoreUntil = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
  const rejoinBlockUntil = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const { error } = await supabaseAdmin
    .from("users")
    .update({
      deleted_at: now.toISOString(),
      restore_until: restoreUntil.toISOString(),
      rejoin_block_until: rejoinBlockUntil.toISOString(),
      purge_at: rejoinBlockUntil.toISOString(),
      plan_status: "canceled", // 필요 시
      updated_at: now.toISOString(),
    })
    .eq("id", userId)
    .is("deleted_at", null);

  if (error) return NextResponse.json({ message: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
