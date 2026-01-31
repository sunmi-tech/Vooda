// app/api/membership/plans/route.ts
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/libs/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/membership/plans
 * - /membership 페이지에서 요금제(플랜) 목록 보여주기용
 * - is_active = true 인 플랜만 반환
 */

type PlanRow = {
  id: string;
  name: string;
  price: number;
  currency: string;
  is_active: boolean;
  created_at: string;
};

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("items")
    .select("id,name,price,currency,is_active,created_at")
    .eq("is_active", true)
    .order("price", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 },
    );
  }

  // 화면 표시용 최소 필드만 반환
  const plans = (data as PlanRow[]).map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    currency: p.currency,
  }));

  return NextResponse.json({ plans });
}
