import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/libs/supabase-admin";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ handle: string }> }
) {
  const { handle } = await params;

  if (!handle) {
    return NextResponse.json({ error: "HANDLE_REQUIRED" }, { status: 400 });
  }

  // 1) handle로 page 조회 (is_published가 true인 것만)
  const { data: page, error: pageErr } = await supabaseAdmin
    .from("pages")
    .select("id, handle, is_published")
    .eq("handle", handle)
    .eq("is_published", true)
    .maybeSingle();

  if (pageErr) {
    return NextResponse.json({ error: pageErr.message }, { status: 500 });
  }

  if (!page) {
    return NextResponse.json({ error: "PAGE_NOT_FOUND" }, { status: 404 });
  }

  const pageId = page.id;

  // 2) profile 조회
  const { data: profile, error: profErr } = await supabaseAdmin
    .from("page_profile")
    .select("page_name, bio, profile_image_url")
    .eq("page_id", pageId)
    .maybeSingle();

  if (profErr) {
    return NextResponse.json({ error: profErr.message }, { status: 500 });
  }

  // 3) social 조회 (is_active가 true인 것만)
  const { data: social, error: socialErr } = await supabaseAdmin
    .from("page_social_links")
    .select("type, value, label, sort_order")
    .eq("page_id", pageId)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (socialErr) {
    return NextResponse.json({ error: socialErr.message }, { status: 500 });
  }

  // 4) blocks 조회 (is_active가 true인 것만)
  const { data: blocks, error: blocksErr } = await supabaseAdmin
    .from("page_blocks")
    .select("id, type, data, sort_order")
    .eq("page_id", pageId)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (blocksErr) {
    return NextResponse.json({ error: blocksErr.message }, { status: 500 });
  }

  return NextResponse.json({
    page,
    profile,
    social: social ?? [],
    blocks: blocks ?? [],
  });
}
