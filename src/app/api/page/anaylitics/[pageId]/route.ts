import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/libs/supabase-admin";
import { isUuid } from "@/libs/track";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

function isoDayStart(d: string) {
  return new Date(`${d}T00:00:00.000Z`).toISOString();
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ pageId: string }> }
) {
  const { pageId } = await params;
  if (!pageId || !isUuid(pageId)) return NextResponse.json({ error: "Invalid pageId" }, { status: 400 });

  const { searchParams } = new URL(req.url);

  // KPI/Top/Device 범위(없으면 전체 누적)
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const fromTs = from ? isoDayStart(from) : null;
  const toTs = to ? isoDayStart(to) : null;

  // 최근 7일 일별 차트는 자동 계산(오늘 포함 7일)
  const now = new Date();
  const to7 = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)); // 내일 00:00Z
  const from7 = new Date(to7.getTime() - 7 * 24 * 60 * 60 * 1000);
  const from7Ts = from7.toISOString();
  const to7Ts = to7.toISOString();

  const months = Number(searchParams.get("months") ?? "6");

  const [kpiRes, topRes, devRes, dailyRes, monthlyRes] = await Promise.all([
    supabaseAdmin.rpc("get_stats_kpi", { p_page_id: pageId, p_from: fromTs, p_to: toTs }),
    supabaseAdmin.rpc("get_stats_top_links", { p_page_id: pageId, p_limit: 5, p_from: fromTs, p_to: toTs }),
    supabaseAdmin.rpc("get_stats_device_rank", { p_page_id: pageId, p_from: fromTs, p_to: toTs }),
    supabaseAdmin.rpc("get_stats_daily", { p_page_id: pageId, p_from: from7Ts, p_to: to7Ts }),
    supabaseAdmin.rpc("get_stats_monthly", { p_page_id: pageId, p_months: months }),
  ]);

  const anyErr = kpiRes.error || topRes.error || devRes.error || dailyRes.error || monthlyRes.error;
  if (anyErr) {
    const e = anyErr;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }

  return NextResponse.json({
    kpi: kpiRes.data?.[0] ?? { views: 0, visitors: 0, clicks: 0, ctr: 0 },
    topLinks: topRes.data ?? [],
    deviceRank: devRes.data ?? [],
    daily7: dailyRes.data ?? [],
    monthly: monthlyRes.data ?? [],
  });
}
