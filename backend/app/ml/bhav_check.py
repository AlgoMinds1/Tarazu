"""
Step 9: Calibrated Bhav Check logic reading only precomputed `forecasts` rows.
- Tuned thresholds from 7d Onion backtest WAPE (Pune 7.1%, Solapur 10.8%, Lasalgaon 8.2%):
  * green: offer >= fair_take_home * (1 - 0.05)  [within 5% / ~1x WAPE]
  * amber: offer >= fair_take_home * (1 - 0.15)  [5% to 15% below fair take-home]
  * red:   offer <  fair_take_home * (1 - 0.15)  [>15% below fair take-home]
  * grey:  not eligible, low confidence (<10 folds), or stale data (>7 days old)
- Verdict uses MEDIAN forecast; lower bound is used ONLY for conservative wait advice.
- Compares ONLY mandis with the same primary variety.
"""
from datetime import date
from sqlalchemy.orm import Session

from app.models import Forecast, Mandi

GREEN_GAP_PCT = 0.05
AMBER_GAP_PCT = 0.15
STALE_DAYS_LIMIT = 7
PLAUSIBLE_MIN_INR_Q = 200.0
PLAUSIBLE_MAX_INR_Q = 15000.0

QUALITY_MULTIPLIER = {
    "good": 1.05,
    "average": 1.00,
    "poor": 0.90,
}

VERDICT_LABELS = {
    "en": {
        "green": "Fair offer",
        "amber": "Slightly low, try to negotiate",
        "red": "Too low, do not sell now",
        "grey": "Cannot judge reliably",
    },
    "hi": {
        "green": "उचित भाव",
        "amber": "थोड़ा कम है, मोलभाव करें",
        "red": "बहुत कम भाव, अभी न बेचें",
        "grey": "विश्वसनीय आकलन संभव नहीं",
    },
    "mr": {
        "green": "योग्य भाव",
        "amber": "थोडा कमी आहे, घासाघीस करा",
        "red": "खूप कमी भाव, आता विकू नका",
        "grey": "विश्वसनीय अंदाज देता येत नाही",
    },
}


def compute_take_home(
    gross_per_q: float,
    transport_per_q: float,
    commission_pct: float,
    handling_per_q: float,
    shrinkage_pct: float,
    sale_point: str,
    quality: str = "average",
) -> float:
    mult = QUALITY_MULTIPLIER.get(quality, 1.0)
    adj_gross = gross_per_q * mult
    transport = transport_per_q if sale_point in ("farm", "village") else 0.0
    commission = adj_gross * (commission_pct / 100.0)
    shrinkage = adj_gross * (shrinkage_pct / 100.0)
    return round(adj_gross - transport - commission - handling_per_q - shrinkage, 2)


def fmt_date_human(d: date | None) -> str | None:
    if d is None:
        return None
    return f"{d.day} {d.strftime('%b %Y')}"


def evaluate_bhav_check(
    db: Session,
    crop: str,
    mandi_id: str,
    quantity_q: float,
    offer_inr_per_q: float,
    sale_point: str = "farm",
    lang: str = "en",
    quality: str = "average",
    transport_per_q: float | None = None,
    commission_pct: float | None = None,
    handling_per_q: float | None = None,
    shrinkage_pct: float | None = None,
    ref_today: date | None = None,
) -> dict:
    crop = crop.strip().lower()
    lang = lang if lang in ("en", "hi", "mr") else "en"
    quality = quality if quality in QUALITY_MULTIPLIER else "average"
    ref_today = ref_today or date(2026, 12, 6)

    # 1. Implausible offer check -> needs_confirmation instead of verdict
    if offer_inr_per_q < PLAUSIBLE_MIN_INR_Q or offer_inr_per_q > PLAUSIBLE_MAX_INR_Q:
        return {
            "eligible": True,
            "needs_confirmation": True,
            "confirmation_message": f"Offer ₹{offer_inr_per_q:,.0f}/q is outside plausible range (₹{PLAUSIBLE_MIN_INR_Q:,.0f}–₹{PLAUSIBLE_MAX_INR_Q:,.0f}/q). Please confirm.",
            "verdict": None,
            "verdict_label": None,
            "fair_take_home_inr_q": None,
            "gap_inr_q": None,
            "gap_total_inr": None,
            "best_mandi_id": None,
            "best_mandi_name": None,
            "best_mandi_distance_km": None,
            "wait_advice": None,
            "reason_sentence": None,
            "reasons": [],
            "reliability": None,
            "model_name": None,
            "model_label": None,
            "data_freshness": None,
            "unit": "₹/q",
            "is_mock": False,
        }

    mandi = db.query(Mandi).filter(Mandi.id == mandi_id).first()
    if not mandi:
        return {
            "eligible": False,
            "needs_confirmation": False,
            "verdict": "grey",
            "verdict_label": VERDICT_LABELS[lang]["grey"],
            "fair_take_home_inr_q": None,
            "gap_inr_q": None,
            "gap_total_inr": None,
            "best_mandi_id": None,
            "best_mandi_name": None,
            "best_mandi_distance_km": None,
            "wait_advice": "Unknown mandi; cannot evaluate.",
            "reason_sentence": "Mandi not found.",
            "reasons": [],
            "reliability": "Not Eligible",
            "model_name": None,
            "model_label": None,
            "data_freshness": None,
            "unit": "₹/q",
            "is_mock": False,
        }

    eligible = (not mandi.is_neighbour_only) and (crop in (mandi.eligible_crops or []))
    latest_fc = (
        db.query(Forecast)
        .filter(Forecast.mandi_id == mandi.id, Forecast.crop == crop, Forecast.horizon_days == 7)
        .order_by(Forecast.made_on.desc())
        .first()
    )

    if not eligible or not latest_fc:
        return {
            "eligible": False,
            "needs_confirmation": False,
            "verdict": "grey",
            "verdict_label": VERDICT_LABELS[lang]["grey"],
            "fair_take_home_inr_q": None,
            "gap_inr_q": None,
            "gap_total_inr": None,
            "best_mandi_id": None,
            "best_mandi_name": None,
            "best_mandi_distance_km": None,
            "wait_advice": "Not enough historical data for this mandi and crop.",
            "reason_sentence": "Not enough data to evaluate this mandi and crop.",
            "reasons": [],
            "reliability": "Not Eligible" if not eligible else "Low Confidence",
            "model_name": None,
            "model_label": None,
            "data_freshness": fmt_date_human(latest_fc.data_freshness) if latest_fc else None,
            "unit": "₹/q",
            "is_mock": False,
        }

    stale_days = (ref_today - latest_fc.data_freshness).days
    is_stale = stale_days > STALE_DAYS_LIMIT
    is_low_conf = latest_fc.reliability == "Low Confidence"

    if is_stale or is_low_conf:
        reason_msg = (
            f"Data is stale ({stale_days} days old)."
            if is_stale
            else "Low confidence (<10 backtest folds); grey verdict returned."
        )
        return {
            "eligible": True,
            "needs_confirmation": False,
            "verdict": "grey",
            "verdict_label": VERDICT_LABELS[lang]["grey"],
            "fair_take_home_inr_q": None,
            "gap_inr_q": None,
            "gap_total_inr": None,
            "best_mandi_id": mandi.id,
            "best_mandi_name": mandi.name,
            "best_mandi_distance_km": mandi.distance_km,
            "wait_advice": reason_msg,
            "reason_sentence": latest_fc.sentences.get(lang, reason_msg),
            "reasons": latest_fc.drivers,
            "reliability": latest_fc.reliability,
            "model_name": latest_fc.model_name,
            "model_label": "baseline forecast" if latest_fc.model_name == "baseline" else latest_fc.model_name,
            "data_freshness": fmt_date_human(latest_fc.data_freshness),
            "unit": "₹/q",
            "is_mock": False,
        }

    # 2. Same-variety comparison across eligible mandis for this crop
    all_mandis = db.query(Mandi).filter(Mandi.is_neighbour_only.is_(False)).all()
    ranked = []
    for m in all_mandis:
        if crop not in (m.eligible_crops or []):
            continue
        fc = (
            db.query(Forecast)
            .filter(
                Forecast.mandi_id == m.id,
                Forecast.crop == crop,
                Forecast.horizon_days == 7,
                Forecast.variety == latest_fc.variety,
            )
            .order_by(Forecast.made_on.desc())
            .first()
        )
        if not fc:
            continue
        t_cost = transport_per_q if (transport_per_q is not None and m.id == mandi.id) else m.transport_per_q
        c_pct = commission_pct if (commission_pct is not None and m.id == mandi.id) else m.commission_pct
        h_cost = handling_per_q if (handling_per_q is not None and m.id == mandi.id) else m.handling_per_q
        s_pct = shrinkage_pct if (shrinkage_pct is not None and m.id == mandi.id) else m.shrinkage_pct

        med_net = compute_take_home(fc.price_median, t_cost, c_pct, h_cost, s_pct, sale_point, quality)
        low_net = compute_take_home(fc.price_lower, t_cost, c_pct, h_cost, s_pct, sale_point, quality)
        ranked.append((med_net, low_net, m, fc))

    ranked.sort(key=lambda x: x[0], reverse=True)
    best_med, best_low, best_m, best_fc = ranked[0]

    # 3. Verdict uses MEDIAN fair take-home
    if offer_inr_per_q >= best_med * (1.0 - GREEN_GAP_PCT):
        verdict = "green"
    elif offer_inr_per_q >= best_med * (1.0 - AMBER_GAP_PCT):
        verdict = "amber"
    else:
        verdict = "red"

    gap_per_q = round(offer_inr_per_q - best_med, 2)
    gap_total = round(gap_per_q * max(1.0, quantity_q), 2)

    # 4. Lower bound used ONLY for conservative wait advice
    low_diff = round(best_low - offer_inr_per_q, 0)
    if verdict in ("red", "amber"):
        if low_diff > 0:
            wait_advice = f"Wait 5–7 days (conservative lower bound +₹{low_diff:,.0f}/q above offer)"
        else:
            wait_advice = f"Negotiate toward ₹{best_med:,.0f}/q or sell at {best_m.name} ({best_fc.variety})"
    else:
        wait_advice = "Sell now or within 48h"

    return {
        "eligible": True,
        "needs_confirmation": False,
        "verdict": verdict,
        "verdict_label": VERDICT_LABELS[lang][verdict],
        "fair_take_home_inr_q": best_med,
        "gap_inr_q": gap_per_q,
        "gap_total_inr": gap_total,
        "best_mandi_id": best_m.id,
        "best_mandi_name": best_m.name,
        "best_mandi_distance_km": best_m.distance_km,
        "variety": latest_fc.variety,
        "quality": quality,
        "wait_advice": wait_advice,
        "reason_sentence": latest_fc.sentences.get(lang, ""),
        "reasons": latest_fc.drivers,
        "reliability": latest_fc.reliability,
        "model_name": latest_fc.model_name,
        "model_label": "baseline forecast" if latest_fc.model_name == "baseline" else latest_fc.model_name,
        "data_freshness": fmt_date_human(latest_fc.data_freshness),
        "unit": "₹/q",
        "is_mock": False,
    }
