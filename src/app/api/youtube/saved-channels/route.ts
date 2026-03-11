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

export async function getUserIdFromRequest(req: Request): Promise<{ userId: string } | { error: NextResponse }> {
  const token = await getToken({
    req: req as Parameters<typeof getToken>[0]["req"],
    secret: process.env.NEXTAUTH_SECRET,
  });
  const userId = (token as { userId?: string } | null)?.userId;
  if (!isUuid(userId)) {
    return { error: NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 }) };
  }

  const { data: userRow, error: userErr } = await supabaseAdmin
    .from("users")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (userErr || !userRow) {
    return {
      error: NextResponse.json(
        {
          error: "USER_NOT_FOUND",
          message: "로그인 정보가 만료되었거나 올바르지 않습니다. 다시 로그인해주세요.",
        },
        { status: 401 }
      ),
    };
  }

  return { userId };
}

/** 채널 저장 기능 사용 가능 플랜 (subscriptions.plan_id) */
const SAVE_CHANNELS_PLAN_IDS = ["business_all", "pro_contents"] as const;

export async function checkSaveChannelsPermission(userId: string): Promise<{ ok: true } | { error: NextResponse }> {
  const { data: sub, error } = await supabaseAdmin
    .from("subscriptions")
    .select("status, plan_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return {
      error: NextResponse.json(
        { error: "SUBSCRIPTION_CHECK_FAILED", detail: error.message },
        { status: 500 }
      ),
    };
  }

  const isAllowed =
    (sub?.status === "active" || sub?.status === "trialing") &&
    sub?.plan_id != null &&
    SAVE_CHANNELS_PLAN_IDS.includes(sub.plan_id as (typeof SAVE_CHANNELS_PLAN_IDS)[number]);

  if (!isAllowed) {
    return {
      error: NextResponse.json(
        {
          error: "PLAN_REQUIRED",
          code: "PLAN_REQUIRED",
          message: "채널 저장 기능은 Business 또는 Pro 구독 회원만 이용할 수 있습니다.",
        },
        { status: 403 }
      ),
    };
  }

  return { ok: true };
}

type YtChannelRow = {
  channel_id: string;
  title: string | null;
  thumbnail_url: string | null;
  subscriber_count: number | null;
  view_count: number | null;
  video_count: number | null;
  published_at: string | null;
  last_fetched_at: string | null;
};

type SavedChannelRow = {
  created_at: string;
  channel_id: string;
  yt_channels: YtChannelRow | YtChannelRow[] | null;
};

export async function GET(req: Request) {
  try {
    const auth = await getUserIdFromRequest(req);
    if ("error" in auth) return auth.error;
    const { userId } = auth;

    const perm = await checkSaveChannelsPermission(userId);
    if ("error" in perm) return perm.error;

    const { data, error } = await supabaseAdmin
      .from("user_saved_channels")
      .select(
        `
        created_at,
        channel_id,
        yt_channels (
          channel_id,
          title,
          thumbnail_url,
          subscriber_count,
          view_count,
          video_count,
          published_at,
          last_fetched_at
        )
      `
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { ok: false, error: "QUERY_FAILED", detail: error.message },
        { status: 500 }
      );
    }

    const items = (data ?? []).map((row: SavedChannelRow) => {
      const channel = Array.isArray(row.yt_channels)
        ? row.yt_channels[0] ?? null
        : row.yt_channels ?? null;
      return {
        saved_at: row.created_at,
        channel_id: row.channel_id,
        channel,
      };
    });

    return NextResponse.json({ ok: true, items });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await getUserIdFromRequest(req);
    if ("error" in auth) return auth.error;
    const { userId } = auth;

    const perm = await checkSaveChannelsPermission(userId);
    if ("error" in perm) return perm.error;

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
