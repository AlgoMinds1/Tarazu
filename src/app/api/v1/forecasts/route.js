import { NextResponse } from "next/server";
import { FORECAST_SERIES_14D, MANDIS, SHAP_REASONS } from "@/mock/mandis";
export async function GET(req) {
    const { searchParams } = new URL(req.url);
    const mandiId = searchParams.get("mandi_id") ?? "lasalgaon";
    const crop = (searchParams.get("crop") ?? "onion");
    const horizon = Number(searchParams.get("horizon") ?? "14") === 7 ? 7 : 14;
    const mandi = MANDIS.find((m) => m.id === mandiId) ?? MANDIS[0];
    const series = horizon === 7 ? FORECAST_SERIES_14D.slice(0, 17) : FORECAST_SERIES_14D;
    return NextResponse.json({
        mandi_id: mandi.id,
        crop,
        horizon,
        unit: "₹/q",
        data_freshness: mandi.dataFreshness,
        reliability: mandi.reliability,
        lower_bound: mandi.predicted7dLower[crop],
        median: mandi.predicted7dMedian[crop],
        upper_bound: mandi.predicted7dUpper[crop],
        series,
        shap_reasons: SHAP_REASONS,
        is_mock: true,
    });
}
