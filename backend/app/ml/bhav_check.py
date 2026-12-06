"""
Step 9: Calibrated Bhav Check logic reading only precomputed `forecasts` rows.
- Starting cut-offs (tuned/checked against 7d Onion backtest WAPE):
  * green: offer >= 95% of fair_take_home
  * amber: 85% <= offer < 95% of fair_take_home
  * red:   offer < 85% of fair_take_home
  * grey:  stale data (>7d), not eligible, reliability == 'low', or width/median >= 0.50
- Verdict uses MEDIAN; lower bound is used ONLY for wait advice.
- Compares ONLY mandis with the same primary variety.
- needs_confirmation when offer < 40% or > 250% of today's modal price.
"""
from datetime import date
from sqlalchemy.orm import Session

from app.models import Forecast, Mandi, Price

GREEN_PCT = 0.95
AMBER_PCT = 0.85
STALE_DAYS_LIMIT = 7
MIN_MODAL_RATIO = 0.40
MAX_MODAL_RATIO = 2.50

BASELINE_LABELS = {
    "naive": "last reported",
    "ma7": "7-day average",
    "shrunk": "shrunk average",
}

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


def format_model_label(model_name: str | None, baseline_type: str | None) -> str | None:
    if not model_name:
        return None
    if model_name == "baseline":
        b_desc = BASELINE_LABELS.get(baseline_type or "", baseline_type or "baseline")
        return f"baseline forecast ({b_desc})"
    return model_name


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

    mandi = db.query(Mandi).filter(Mandi.id == mandi_id).first()
    if not mandi:
        return {
            "eligible": False,
            "needs_confirmation": False,
            "verdict": "grey",
            "verdict_label": VERDICT_LABELS[lang]["grey"],
            "rupee_gap": None,
            "gap_inr_q": None,
            "gap_total_inr": None,
            "fair_take_home": None,
            "fair_take_home_inr_q": None,
            "wait_advice": "Unknown mandi; cannot evaluate.",
            "best_mandi": None,
            "best_mandi_id": None,
            "best_mandi_name": None,
            "best_mandi_distance_km": None,
            "reasons": {"en": "", "hi": "", "mr": ""},
            "reason_sentence": "Mandi not found.",
            "reliability": "low",
            "model_name": None,
            "baseline_type": None,
            "model_label": None,
            "price_lower": None,
            "price_upper": None,
            "data_freshness": None,
            "unit": "₹/q",
            "grade_note": "Modal price ignores grade.",
            "is_mock": False,
        }

    eligible = (not mandi.is_neighbour_only) and (crop in (mandi.eligible_crops or []))
    latest_fc = (
        db.query(Forecast)
        .filter(Forecast.mandi_id == mandi.id, Forecast.crop == crop, Forecast.horizon_days == 7)
        .order_by(Forecast.made_on.desc())
        .first()
    )
    latest_price = (
        db.query(Price)
        .filter(Price.mandi_id == mandi.id, Price.crop == crop, Price.is_primary_variety.is_(True))
        .order_by(Price.date.desc())
        .first()
    )

    if not eligible or not latest_fc:
        return {
            "eligible": False,
            "needs_confirmation": False,
            "verdict": "grey",
            "verdict_label": VERDICT_LABELS[lang]["grey"],
            "rupee_gap": None,
            "gap_inr_q": None,
            "gap_total_inr": None,
            "fair_take_home": None,
            "fair_take_home_inr_q": None,
            "wait_advice": "Not enough historical data for this mandi and crop.",
            "best_mandi": None,
            "best_mandi_id": None,
            "best_mandi_name": None,
            "best_mandi_distance_km": None,
            "reasons": {"en": "", "hi": "", "mr": ""},
            "reason_sentence": "Not enough data to evaluate this mandi and crop.",
            "reliability": "low",
            "model_name": None,
            "baseline_type": None,
            "model_label": None,
            "price_lower": None,
            "price_upper": None,
            "data_freshness": fmt_date_human(latest_fc.data_freshness) if latest_fc else None,
            "unit": "₹/q",
            "grade_note": "Modal price ignores grade.",
            "is_mock": False,
        }

    # Check implausible offer against today's modal price (<40% or >250%)
    today_modal = float(latest_price.modal_price) if latest_price else float(latest_fc.price_median)
    if offer_inr_per_q < today_modal * MIN_MODAL_RATIO or offer_inr_per_q > today_modal * MAX_MODAL_RATIO:
        return {
            "eligible": True,
            "needs_confirmation": True,
            "confirmation_message": (
                f"Offer ₹{offer_inr_per_q:,.0f}/q is outside 40%–250% of today's modal price "
                f"(₹{today_modal:,.0f}/q). Please confirm."
            ),
            "verdict": None,
            "verdict_label": None,
            "rupee_gap": None,
            "gap_inr_q": None,
            "gap_total_inr": None,
            "fair_take_home": None,
            "fair_take_home_inr_q": None,
            "wait_advice": None,
            "best_mandi": None,
            "best_mandi_id": None,
            "best_mandi_name": None,
            "best_mandi_distance_km": None,
            "reasons": latest_fc.sentences,
            "reason_sentence": None,
            "reliability": latest_fc.reliability,
            "model_name": latest_fc.model_name,
            "baseline_type": latest_fc.price_baseline_type,
            "model_label": format_model_label(latest_fc.model_name, latest_fc.price_baseline_type),
            "price_lower": latest_fc.price_lower,
            "price_upper": latest_fc.price_upper,
            "data_freshness": fmt_date_human(latest_fc.data_freshness),
            "unit": "₹/q",
            "grade_note": "Modal price ignores grade.",
            "is_mock": False,
        }

    stale_days = (ref_today - latest_fc.data_freshness).days
    is_stale = stale_days > STALE_DAYS_LIMIT
    is_low_rel = latest_fc.reliability == "low"
    is_wide = latest_fc.price_width_ratio is not None and latest_fc.price_width_ratio >= 0.50

    if is_stale or is_low_rel or is_wide:
        if is_stale:
            reason_msg = f"Data is stale ({stale_days} days old)."
        elif is_wide:
            reason_msg = f"Forecast interval is too wide (width/median={latest_fc.price_width_ratio:.2f} >= 0.50)."
        else:
            reason_msg = "Reliability is low on rolling backtest; grey verdict returned."
        return {
            "eligible": True,
            "needs_confirmation": False,
            "verdict": "grey",
            "verdict_label": VERDICT_LABELS[lang]["grey"],
            "rupee_gap": None,
            "gap_inr_q": None,
            "gap_total_inr": None,
            "fair_take_home": None,
            "fair_take_home_inr_q": None,
            "wait_advice": reason_msg,
            "best_mandi": {"id": mandi.id, "name": mandi.name, "distance_km": mandi.distance_km, "variety": latest_fc.variety},
            "best_mandi_id": mandi.id,
            "best_mandi_name": mandi.name,
            "best_mandi_distance_km": mandi.distance_km,
            "reasons": latest_fc.sentences,
            "reason_sentence": latest_fc.sentences.get(lang, reason_msg),
            "reliability": latest_fc.reliability,
            "model_name": latest_fc.model_name,
            "baseline_type": latest_fc.price_baseline_type,
            "model_label": format_model_label(latest_fc.model_name, latest_fc.price_baseline_type),
            "price_lower": latest_fc.price_lower,
            "price_upper": latest_fc.price_upper,
            "data_freshness": fmt_date_human(latest_fc.data_freshness),
            "unit": "₹/q",
            "grade_note": "Modal price ignores grade.",
            "is_mock": False,
        }

    # Same-variety comparison across eligible mandis for this crop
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
        cost_defaults = {
            "transport_per_q": t_cost if sale_point in ("farm", "village") else 0.0,
            "commission_pct": c_pct,
            "handling_per_q": h_cost,
            "shrinkage_pct": s_pct,
            "sale_point": sale_point,
            "quality": quality,
        }
        ranked.append((med_net, low_net, m, fc, cost_defaults))

    ranked.sort(key=lambda x: x[0], reverse=True)
    best_med, best_low, best_m, best_fc, best_costs = ranked[0]

    # Verdict uses MEDIAN fair take-home (95% / 85% starting cut-offs)
    if offer_inr_per_q >= best_med * GREEN_PCT:
        verdict = "green"
    elif offer_inr_per_q >= best_med * AMBER_PCT:
        verdict = "amber"
    else:
        verdict = "red"

    gap_per_q = round(offer_inr_per_q - best_med, 2)
    gap_total = round(gap_per_q * max(1.0, quantity_q), 2)

    # Lower bound used ONLY for conservative wait advice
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
        "rupee_gap": gap_per_q,
        "gap_inr_q": gap_per_q,
        "gap_total_inr": gap_total,
        "fair_take_home": {
            "net_inr_q": best_med,
            "cost_defaults": best_costs,
        },
        "fair_take_home_inr_q": best_med,
        "wait_advice": wait_advice,
        "best_mandi": {
            "id": best_m.id,
            "name": best_m.name,
            "distance_km": best_m.distance_km,
            "variety": best_fc.variety,
        },
        "best_mandi_id": best_m.id,
        "best_mandi_name": best_m.name,
        "best_mandi_distance_km": best_m.distance_km,
        "variety": latest_fc.variety,
        "quality": quality,
        "reasons": latest_fc.sentences,
        "reason_sentence": latest_fc.sentences.get(lang, ""),
        "reliability": latest_fc.reliability,
        "model_name": latest_fc.model_name,
        "baseline_type": latest_fc.price_baseline_type,
        "model_label": format_model_label(latest_fc.model_name, latest_fc.price_baseline_type),
        "price_lower": latest_fc.price_lower,
        "price_upper": latest_fc.price_upper,
        "data_freshness": fmt_date_human(latest_fc.data_freshness),
        "unit": "₹/q",
        "grade_note": "Modal price ignores grade.",
        "is_mock": False,
    }
