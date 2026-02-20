import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/libs/supabase-admin";
import { getClientIp, hashIp, isUuid, getDevice } from "@/libs/track";

type Body = {
  pageId: string;
  isVisitor?: boolean; // 방문자 여부 (24시간 내 첫 방문인지)
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;

    if (!body?.pageId || !isUuid(body.pageId)) {
      return NextResponse.json({ error: "Invalid pageId" }, { status: 400 });
    }

    const headers = req.headers;
    const ip = getClientIp(headers);
    const ipHash = ip ? hashIp(ip) : null;

    const userAgent = headers.get("user-agent");
    const referrer = headers.get("referer");

    // ✅ 추가
    const country =
      headers.get("x-vercel-ip-country") ??
      headers.get("cf-ipcountry") ??
      null;

    const device = getDevice(userAgent);

    // 조회수는 항상 카운트, 방문자는 isVisitor가 true일 때만 카운트
    const { error } = await supabaseAdmin.from("page_views").insert({
      page_id: body.pageId,
      ip_hash: ipHash,
      user_agent: userAgent,
      referrer,
      country,
      device,
      is_visitor: body.isVisitor ?? false, // 방문자 여부 (24시간 내 첫 방문인 경우만 true)
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}
