import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/libs/supabase-admin";
import { getClientIp, hashIp, isUuid, getDevice } from "@/libs/track";

function getCountry(headers: Headers): string | null {
  return headers.get("x-vercel-ip-country") ?? headers.get("cf-ipcountry") ?? null;
}

function pickFirstUrl(obj: any, keys: string[]) {
  for (const k of keys) {
    const v = obj?.[k];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return undefined;
}

function normalizeExternalUrl(raw: string) {
  const s = raw.trim();

  // 위험 스킴 차단
  if (/^(javascript|data|vbscript):/i.test(s)) return null;

  // 스킴 없으면 https 붙이기
  const withScheme = /^https?:\/\//i.test(s) ? s : `https://${s}`;

  try {
    const u = new URL(withScheme);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.toString();
  } catch {
    return null;
  }
}

export async function GET(
  req: Request,
  ctx: { params: any } // Next 버전/타입 차이를 안전하게 커버
) {
  const params = await Promise.resolve(ctx.params);
  const blockId = params?.blockId as string | undefined;

  const { searchParams } = new URL(req.url);
  const itemIndexRaw = searchParams.get("item");
  const itemIndex = itemIndexRaw !== null ? Number.parseInt(itemIndexRaw, 10) : null;

  if (!blockId || !isUuid(blockId)) {
    return NextResponse.json({ error: "Invalid blockId" }, { status: 400 });
  }

  const { data: block, error: blockErr } = await supabaseAdmin
    .from("page_blocks")
    .select("id, page_id, type, data, is_active")
    .eq("id", blockId)
    .maybeSingle();

  if (blockErr) {
    console.error("Block fetch error:", blockErr);
    return NextResponse.json({ error: blockErr.message }, { status: 500 });
  }
  if (!block || block.is_active === false) {
    return NextResponse.json({ error: "Block not found" }, { status: 404 });
  }

  const data: any = block.data ?? {};
  let rawUrl: string | undefined;

  if (block.type === "link") {
    rawUrl = pickFirstUrl(data, ["linkUrl", "url", "href"]);
  } else if (block.type === "purchase-link") {
    const items: any[] = data.purchaseItems ?? [];
    const idx = itemIndex ?? 0; // item 없으면 0번 fallback (원치 않으면 제거)
    rawUrl = pickFirstUrl(items[idx] ?? {}, ["linkUrl", "url", "href"]);
  } else if (block.type === "image") {
    const images: any[] = data.images ?? [];
    if (images.length > 0) {
      const idx = itemIndex ?? 0; // item 없으면 0번 fallback (원치 않으면 제거)
      rawUrl = pickFirstUrl(images[idx] ?? {}, ["linkUrl", "url", "href"]);
    } else {
      rawUrl = pickFirstUrl(data, ["linkUrl", "url", "href"]); // 구버전 단일 필드 대응
    }
  } else if (block.type === "schedule") {
    const items: any[] = data.scheduleItems ?? [];
    const idx = itemIndex ?? 0; // item 없으면 0번 fallback (원치 않으면 제거)
    rawUrl = pickFirstUrl(items[idx] ?? {}, ["linkUrl", "url", "href"]);
  } else if (block.type === "event-banner") {
    rawUrl = pickFirstUrl(data, ["linkUrl", "url", "href"]);
  }

  if (!rawUrl) {
    console.error("Missing url:", { blockType: block.type, itemIndex, blockData: data });
    return NextResponse.json(
      { error: "Missing url", details: { blockType: block.type, itemIndex } },
      { status: 400 }
    );
  }

  const url = normalizeExternalUrl(rawUrl);
  if (!url) {
    console.error("Invalid redirect url:", rawUrl);
    return NextResponse.json({ error: "Invalid url" }, { status: 400 });
  }

  // 메타데이터
  const headers = req.headers;
  const ip = getClientIp(headers);
  const ipHash = ip ? hashIp(ip) : null;

  const userAgent = headers.get("user-agent");
  const referrer = headers.get("referer"); // 헤더 키는 referer
  const country = getCountry(headers);
  const device = getDevice(userAgent);

  // 클릭 로그 (실패해도 이동)
  try {
    const { error: clickErr } = await supabaseAdmin.from("link_clicks").insert({
      page_id: block.page_id,
      block_id: block.id,
      item_index: itemIndex, // 컬럼 있으면 저장 추천
      ip_hash: ipHash,
      user_agent: userAgent,
      referrer,
      country,
      device,
    });
    if (clickErr) console.error("Click log error:", clickErr);
  } catch (e) {
    console.error("Click log exception:", e);
  }

  const res = NextResponse.redirect(url, { status: 307 });
  res.headers.set("Cache-Control", "no-store");
  return res;
}
