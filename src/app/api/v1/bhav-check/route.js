import { NextResponse } from "next/server";
import { MANDIS, SHAP_REASONS } from "@/mock/mandis";
import { calculateTakeHome, evaluateVerdict } from "@/lib/take-home";
const VERDICT_LABELS = {
    en: {
        green: "Fair offer",
        amber: "Slightly low, try to negotiate",
        red: "Too low, do not sell now",
        grey: "We cannot judge this reliably",
    },
    hi: {
        green: "उचित भाव",
        amber: "थोड़ा कम है, मोलभाव करें",
        red: "बहुत कम भाव, अभी न बेचें",
        grey: "विश्वसनीय आकलन संभव नहीं",
    },
    mr: {
        green: "योग्य भाव",
        amber: "थोडा कमी आहे, घासाघीस करा",
        red: "खूप कमी भाव, आता विकू नका",
        grey: "विश्वसनीय अंदाज देता येत नाही",
    },
};
export async function POST(req) {
    const body = (await req.json());
    const crop = body.crop ?? "onion";
    const lang = body.lang ?? "en";
    const salePoint = body.sale_point ?? "farm";
    const quantityQ = Math.max(1, Number(body.quantity_q ?? 1));
    const offerInrPerQ = Math.max(1, Number(body.offer_inr_per_q ?? 0));
    const selectedMandi = MANDIS.find((m) => m.id === body.mandi_id) ?? MANDIS[0];
    const ranked = [...MANDIS]
        .map((m) => ({
        mandi: m,
        breakdown: calculateTakeHome({
            grossPerQ: m.predicted7dLower[crop],
            transportPerQ: m.transportPerQ,
            commissionPct: m.commissionPct,
            handlingPerQ: m.handlingPerQ,
            shrinkagePct: m.shrinkagePct,
            salePoint,
        }),
    }))
        .sort((a, b) => b.breakdown.netPerQ - a.breakdown.netPerQ);
    const best = ranked[0];
    const fairTakeHome = best.breakdown.netPerQ;
    const verdict = evaluateVerdict({
        offerPerQ: offerInrPerQ,
        fairTakeHomePerQ: fairTakeHome,
        isStale: selectedMandi.isStale,
        reliability: selectedMandi.reliability,
    });
    const gapPerQ = offerInrPerQ - fairTakeHome;
    const response = {
        verdict,
        verdict_label: VERDICT_LABELS[lang][verdict],
        fair_take_home_inr_q: fairTakeHome,
        gap_inr_q: gapPerQ,
        gap_total_inr: gapPerQ * quantityQ,
        best_mandi_id: best.mandi.id,
        best_mandi_name: best.mandi.name,
        best_mandi_distance_km: best.mandi.distanceKm,
        wait_advice: verdict === "red" || verdict === "amber"
            ? "Wait 5–7 days (+₹210/q expected)"
            : "Sell now or within 48h",
        reason_sentence: SHAP_REASONS[0].explanation[lang],
        reliability: selectedMandi.reliability,
        data_freshness: selectedMandi.dataFreshness,
        unit: "₹/q",
        is_mock: true,
    };
    return NextResponse.json(response);
}
