import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

function isUuid(v: unknown) {
    return (
        typeof v === "string" &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v)
    );
}

export async function GET(req: Request) {
    const token = await getToken({
        req: req as any,
        secret: process.env.NEXTAUTH_SECRET,
    });

    const userId = (token as any)?.userId as string | undefined;
    if (!isUuid(userId)) {
        return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    // 1) 내 page 1개 조회 (현재 1개만 쓰는 전제)
    const { data: page, error: pageErr } = await supabaseAdmin
        .from("pages")
        .select("id, handle, is_published, created_at, updated_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

    if (pageErr) {
        return NextResponse.json({ error: pageErr.message }, { status: 500 });
    }

    // URL 저장(=page 생성)을 아직 안 했다면 null 반환
    if (!page) {
        return NextResponse.json({
            page: null,
            profile: null,
            social: [],
            blocks: [],
        });
    }

    const pageId = page.id;

    // 2) profile (1:1)
    const { data: profile, error: profErr } = await supabaseAdmin
        .from("page_profile")
        .select("page_name, bio, profile_image_url, profile_type, updated_at")
        .eq("page_id", pageId)
        .maybeSingle();

    if (profErr) {
        return NextResponse.json({ error: profErr.message }, { status: 500 });
    }

    // 3) social (0~9)
    const { data: social, error: socialErr } = await supabaseAdmin
        .from("page_social_links")
        .select("type, value, label, sort_order, is_active, updated_at")
        .eq("page_id", pageId)
        .order("sort_order", { ascending: true });

    if (socialErr) {
        return NextResponse.json({ error: socialErr.message }, { status: 500 });
    }

    // 4) blocks (0~N) - 일단 text만 쓰지만 전체를 내려줘도 됨
    const { data: blocks, error: blocksErr } = await supabaseAdmin
        .from("page_blocks")
        .select("id, type, data, sort_order, is_active, updated_at")
        .eq("page_id", pageId)
        .order("sort_order", { ascending: true });

    if (blocksErr) {
        return NextResponse.json({ error: blocksErr.message }, { status: 500 });
    }

    return NextResponse.json({
        page,
        profile, // 없을 수도 있음(null) -> UI에서 기본값 처리 or 저장 시 upsert로 생성됨
        social: social ?? [],
        blocks: blocks ?? [],
    });
}

export async function DELETE(req: Request) {
    const token = await getToken({
        req: req as any,
        secret: process.env.NEXTAUTH_SECRET,
    });

    const userId = (token as any)?.userId as string | undefined;
    if (!isUuid(userId)) {
        return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    // 1) 내 page 1개 조회 (현재 1개만 쓰는 전제)
    const { data: page, error: pageErr } = await supabaseAdmin
        .from("pages")
        .select("id")
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

    if (pageErr) {
        return NextResponse.json({ error: pageErr.message }, { status: 500 });
    }

    // page가 없으면 삭제할 것이 없음
    if (!page) {
        return NextResponse.json({ error: "PAGE_NOT_FOUND" }, { status: 404 });
    }

    const pageId = page.id;

    // 2) pages 테이블에서 삭제 (CASCADE로 관련 데이터도 함께 삭제됨)
    const { error: deleteErr } = await supabaseAdmin
        .from("pages")
        .delete()
        .eq("id", pageId)
        .eq("user_id", userId); // 본인 것만 삭제 가능하도록 확인

    if (deleteErr) {
        return NextResponse.json({ error: deleteErr.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
}
