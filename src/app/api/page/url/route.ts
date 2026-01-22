import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

function normalizeHandle(raw: string) {
    // 1) @ 제거 + 소문자 + trim
    const v = raw.trim().toLowerCase().replace(/^@+/, "");
    // 2) 허용 문자: 영문/숫자/언더스코어/하이픈
    const cleaned = v.replace(/[^a-z0-9_-]/g, "");
    return cleaned;
}

function validateHandle(handle: string) {
    if (!handle) return "EMPTY";
    if (handle.length < 3) return "TOO_SHORT";
    if (handle.length > 20) return "TOO_LONG";
    if (!/^[a-z0-9][a-z0-9_-]*$/.test(handle)) return "INVALID_CHARS";
    if (/[-_]{2,}/.test(handle)) return "TOO_MANY_SEPARATORS";

    // 예약어(원하면 더 추가)
    const reserved = new Set([
        "admin", "api", "login", "logout", "signup", "dashboard", "settings",
    ]);
    if (reserved.has(handle)) return "RESERVED";

    return null;
}

export async function PATCH(req: Request) {
    const token = await getToken({
        req: req as any,
        secret: process.env.NEXTAUTH_SECRET,
    });

    const userId = (token as any)?.userId as string | undefined;
    if (!userId) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const handle = normalizeHandle(String(body.handle ?? ""));
    const reason = validateHandle(handle);
    if (reason) return NextResponse.json({ error: reason }, { status: 400 });

    // 1) 내 page 1개 찾기 (현재 1개만 쓴다는 전제)
    const { data: page, error: findErr } = await supabaseAdmin
        .from("pages")
        .select("id, handle")
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

    if (findErr) return NextResponse.json({ error: findErr.message }, { status: 500 });

    // 2) 업데이트 or 생성
    if (page?.id) {
        const { data, error } = await supabaseAdmin
            .from("pages")
            .update({ handle, is_published: true })
            .eq("id", page.id)
            .select("id, handle, is_published")
            .single();

        if (error) {
            // unique 충돌(duplicate key) -> 409
            if (error.code === "23505" || String(error.message).toLowerCase().includes("duplicate")) {
                return NextResponse.json({ error: "HANDLE_TAKEN" }, { status: 409 });
            }
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ page: data });
    }

    // page가 없으면 새로 생성 (URL 저장이 곧 page 생성)
    const { data, error } = await supabaseAdmin
        .from("pages")
        .insert({ user_id: userId, handle, is_published: true })
        .select("id, handle, is_published")
        .single();

    if (error) {
        if (error.code === "23505" || String(error.message).toLowerCase().includes("duplicate")) {
            return NextResponse.json({ error: "HANDLE_TAKEN" }, { status: 409 });
        }
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ page: data });
}
