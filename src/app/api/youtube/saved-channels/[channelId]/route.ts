import { NextResponse } from "next/server";
import { getUserIdFromRequest, checkSaveChannelsPermission } from "../route";
import { supabaseAdmin } from "@/libs/supabase-admin";

function isValidChannelId(id: string): boolean {
  return /^UC[\w-]{10,}$/.test(id);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ channelId: string }> }
) {
  try {
    const { channelId: raw } = await params;
    const channelId = decodeURIComponent(raw).trim();

    if (!isValidChannelId(channelId)) {
      return NextResponse.json({ error: "INVALID_CHANNEL_ID" }, { status: 400 });
    }

    const auth = await getUserIdFromRequest(req);
    if ("error" in auth) return auth.error;
    const { userId } = auth;

    const perm = await checkSaveChannelsPermission(userId);
    if ("error" in perm) return perm.error;

    const { error } = await supabaseAdmin
      .from("user_saved_channels")
      .delete()
      .eq("user_id", userId)
      .eq("channel_id", channelId);

    if (error) {
      return NextResponse.json(
        { ok: false, error: "DELETE_FAILED", detail: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
