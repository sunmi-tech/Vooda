import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

/** 클라이언트가 이미 조회한 채널 데이터. YouTube API 재호출 없이 이걸로 upsert */
export type SavedChannelPayload = {
  channel_id: string;
  title?: string | null;
  thumbnail_url?: string | null;
  subscriber_count?: number | null;
  view_count?: number | null;
  video_count?: number | null;
  published_at?: string | null;
};

type Body = { channels: SavedChannelPayload[] };

function assertChannelId(id: string) {
  if (!/^UC[\w-]{10,}$/.test(id)) throw new Error("INVALID_CHANNEL_ID");
}

function isUuid(v: unknown): v is string {
  return (
    typeof v === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v)
  );
}

export async function POST(req: Request) {
  try {
    const token = await getToken({
      req: req as Parameters<typeof getToken>[0]["req"],
      secret: process.env.NEXTAUTH_SECRET,
    });
    const userId = (token as { userId?: string } | null)?.userId;
    if (!isUuid(userId)) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    const body = (await req.json().catch(() => null)) as Body | null;
    const raw = body?.channels ?? [];
    if (!Array.isArray(raw) || raw.length === 0) {
      return NextResponse.json({ error: "EMPTY_CHANNELS" }, { status: 400 });
    }
        if (raw.length > 50) {
      return NextResponse.json({ error: "TOO_MANY_CHANNELS" }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    const channelRows = raw.map((c) => {
      const channelId = String(c.channel_id ?? "").trim();
      assertChannelId(channelId);
      return {
        channel_id: channelId,
        title: c.title ?? "(no title)",
        thumbnail_url: c.thumbnail_url ?? null,
        subscriber_count: c.subscriber_count ?? null,
        view_count: c.view_count ?? null,
        video_count: c.video_count ?? null,
        published_at: c.published_at ?? null,
        last_fetched_at: nowIso,
      };
    });

    const up1 = await supabaseAdmin
      .from("yt_channels")
      .upsert(channelRows, { onConflict: "channel_id" });

    if (up1.error) {
      return NextResponse.json({ error: up1.error.message }, { status: 500 });
    }

    const savedRows = channelRows.map((c) => ({
      user_id: userId,
      channel_id: c.channel_id,
    }));

    const up2 = await supabaseAdmin
      .from("user_saved_channels")
      .upsert(savedRows, { onConflict: "user_id,channel_id", ignoreDuplicates: true });

    if (up2.error) {
      return NextResponse.json({ error: up2.error.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      savedCount: savedRows.length,
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
