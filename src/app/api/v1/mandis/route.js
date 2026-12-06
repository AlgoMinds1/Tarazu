import { NextResponse } from "next/server";
import { MANDIS } from "@/mock/mandis";
export async function GET(req) {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? "").trim().toLowerCase();
    const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? "20") || 20));
    const filtered = q
        ? MANDIS.filter((m) => m.name.toLowerCase().includes(q) ||
            m.district.toLowerCase().includes(q))
        : MANDIS;
    const start = (page - 1) * limit;
    const items = filtered.slice(start, start + limit);
    const next = start + limit < filtered.length ? page + 1 : null;
    return NextResponse.json({
        items,
        page,
        limit,
        total: filtered.length,
        next,
        data_freshness: "4 Dec 2026",
        is_mock: true,
    });
}
