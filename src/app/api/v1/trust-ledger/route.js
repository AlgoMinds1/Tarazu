import { NextResponse } from "next/server";
import { TRUST_LEDGER_ROWS } from "@/mock/mandis";
export async function GET(req) {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? "20") || 20));
    const start = (page - 1) * limit;
    const items = TRUST_LEDGER_ROWS.slice(start, start + limit);
    const next = start + limit < TRUST_LEDGER_ROWS.length ? page + 1 : null;
    return NextResponse.json({
        items,
        page,
        limit,
        total: TRUST_LEDGER_ROWS.length,
        next,
        beat_baseline_pct: 78,
        interval_coverage_pct: 84,
        forecasts_scored: 142,
        data_freshness: "4 Dec 2026",
        is_mock: true,
    });
}
