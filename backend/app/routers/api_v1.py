from datetime import date, timedelta
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db import get_db
from app.ml.bhav_check import evaluate_bhav_check, format_model_label
from app.models import Arrival, Forecast, Mandi, Price

router = APIRouter(prefix="/api/v1", tags=["v1"])


def safe_fmt_date(d: date | None) -> str | None:
    if d is None:
        return None
    return f"{d.day} {d.strftime('%b %Y')}"


def get_mandi_crop_snapshot(db: Session, mandi: Mandi, crop: str) -> dict:
    """Return latest reported price/arrival + precomputed 7d forecast for a mandi x crop."""
    latest_price = (
        db.query(Price)
        .filter(
            Price.mandi_id == mandi.id,
            Price.crop == crop,
            Price.is_primary_variety.is_(True),
        )
        .order_by(Price.date.desc())
        .first()
    )
    latest_arr = (
        db.query(Arrival)
        .filter(
            Arrival.mandi_id == mandi.id,
            Arrival.crop == crop,
            Arrival.is_primary_variety.is_(True),
        )
        .order_by(Arrival.date.desc())
        .first()
    )
    fc7 = (
        db.query(Forecast)
        .filter(Forecast.mandi_id == mandi.id, Forecast.crop == crop, Forecast.horizon_days == 7)
        .order_by(Forecast.made_on.desc())
        .first()
    )
    return {
        "latest_modal_price": latest_price.modal_price if latest_price else None,
        "latest_arrivals_q": latest_arr.arrival_quintals if latest_arr else None,
        "last_date": latest_price.date if latest_price else None,
        "primary_variety": latest_price.variety if latest_price else None,
        "fc7": fc7,
    }


@router.get("/mandis")
def list_mandis(
    crop: str = Query("onion"),
    q: str = Query(""),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=50),
    db: Session = Depends(get_db),
):
    crop = crop.strip().lower()
    query = db.query(Mandi).filter(Mandi.is_neighbour_only.is_(False))
    if q.strip():
        like = f"%{q.strip()}%"
        query = query.filter((Mandi.name.ilike(like)) | (Mandi.district.ilike(like)))

    all_mandis = query.order_by(Mandi.distance_km.asc()).all()
    total = len(all_mandis)
    start = (page - 1) * limit
    page_mandis = all_mandis[start : start + limit]

    items = []
    max_freshness: date | None = None
    for m in page_mandis:
        eligible = crop in (m.eligible_crops or [])
        snap = get_mandi_crop_snapshot(db, m, crop) if eligible else {
            "latest_modal_price": None,
            "latest_arrivals_q": None,
            "last_date": None,
            "primary_variety": None,
            "fc7": None,
        }
        if snap["last_date"] and (max_freshness is None or snap["last_date"] > max_freshness):
            max_freshness = snap["last_date"]
        fc7: Forecast | None = snap["fc7"]
        items.append(
            {
                "id": m.id,
                "name": m.name,
                "district": m.district,
                "state": m.state,
                "distanceKm": m.distance_km,
                "lat": m.lat,
                "lng": m.lng,
                "eligible": eligible,
                "eligible_crops": m.eligible_crops,
                "primaryVariety": {crop: snap["primary_variety"]} if eligible else {},
                "latestModalPrice": {crop: snap["latest_modal_price"]} if eligible else {},
                "predicted7dMedian": {crop: fc7.price_median} if (eligible and fc7) else {},
                "predicted7dLower": {crop: fc7.price_lower} if (eligible and fc7) else {},
                "predicted7dUpper": {crop: fc7.price_upper} if (eligible and fc7) else {},
                "arrivalsTodayQ": {crop: snap["latest_arrivals_q"]} if eligible else {},
                "arrivalsAnomalyZ": {},
                "dpi": {},
                "pressureLabel": None,
                "reliability": fc7.reliability if (eligible and fc7) else None,
                "model_name": fc7.model_name if (eligible and fc7) else None,
                "baseline_type": fc7.price_baseline_type if (eligible and fc7) else None,
                "model_label": format_model_label(fc7.model_name, fc7.price_baseline_type) if (eligible and fc7) else None,
                "dataFreshness": safe_fmt_date(snap["last_date"]),
                "transportPerQ": m.transport_per_q,
                "commissionPct": m.commission_pct,
                "handlingPerQ": m.handling_per_q,
                "shrinkagePct": m.shrinkage_pct,
            }
        )

    return {
        "items": items,
        "page": page,
        "limit": limit,
        "total": total,
        "next": page + 1 if start + limit < total else None,
        "data_freshness": safe_fmt_date(max_freshness),
        "is_mock": False,
    }


@router.get("/forecasts")
def get_forecasts(
    mandi_id: str = Query(...),
    crop: str = Query(...),
    horizon: int = Query(14),
    db: Session = Depends(get_db),
):
    crop = crop.strip().lower()
    horizon_val = 7 if horizon == 7 else 14
    mandi = db.query(Mandi).filter(Mandi.id == mandi_id).first()
    if not mandi:
        raise HTTPException(status_code=404, detail=f"Mandi '{mandi_id}' not found")

    eligible = (not mandi.is_neighbour_only) and (crop in (mandi.eligible_crops or []))
    if not eligible:
        return {
            "mandi_id": mandi.id,
            "crop": crop,
            "horizon": horizon_val,
            "eligible": False,
            "unit": "₹/q",
            "data_freshness": None,
            "reliability": None,
            "model_name": None,
            "model_label": None,
            "lower_bound": None,
            "median": None,
            "upper_bound": None,
            "arrivals_forecast": None,
            "series": [],
            "shap_reasons": [],
            "sentences": {},
            "is_mock": False,
        }

    # Load 30 recent actuals + precomputed h=7 and h=14 forecasts
    hist_prices = (
        db.query(Price)
        .filter(Price.mandi_id == mandi.id, Price.crop == crop, Price.is_primary_variety.is_(True))
        .order_by(Price.date.desc())
        .limit(30)
        .all()
    )
    hist_prices.reverse()

    arr_map = {
        a.date: a.arrival_quintals
        for a in db.query(Arrival)
        .filter(
            Arrival.mandi_id == mandi.id,
            Arrival.crop == crop,
            Arrival.is_primary_variety.is_(True),
            Arrival.date >= (hist_prices[0].date if hist_prices else date.today()),
        )
        .all()
    }

    fc7 = (
        db.query(Forecast)
        .filter(Forecast.mandi_id == mandi.id, Forecast.crop == crop, Forecast.horizon_days == 7)
        .order_by(Forecast.made_on.desc())
        .first()
    )
    fc14 = (
        db.query(Forecast)
        .filter(Forecast.mandi_id == mandi.id, Forecast.crop == crop, Forecast.horizon_days == 14)
        .order_by(Forecast.made_on.desc())
        .first()
    )
    fc_target = fc7 if horizon_val == 7 else (fc14 or fc7)

    last_date = hist_prices[-1].date if hist_prices else None
    last_modal = hist_prices[-1].modal_price if hist_prices else None
    series = [
        {
            "date": safe_fmt_date(p.date),
            "actual": p.modal_price,
            "arrivalsActual": arr_map.get(p.date),
        }
        for p in hist_prices
    ]

    # Append precomputed anchor + 7d (and 14d if requested) forecast points for FanChart
    if series and last_modal is not None and fc_target is not None:
        series[-1]["median"] = last_modal
        series[-1]["lower"] = last_modal
        series[-1]["upper"] = last_modal
        series[-1]["baseline"] = last_modal

        if fc7 is not None and last_date is not None:
            series.append(
                {
                    "date": safe_fmt_date(last_date + timedelta(days=7)),
                    "median": fc7.price_median,
                    "lower": fc7.price_lower,
                    "upper": fc7.price_upper,
                    "baseline": last_modal,
                    "arrivalsForecast": fc7.arrivals_forecast,
                }
            )
        if horizon_val == 14 and fc14 is not None and last_date is not None:
            series.append(
                {
                    "date": safe_fmt_date(last_date + timedelta(days=14)),
                    "median": fc14.price_median,
                    "lower": fc14.price_lower,
                    "upper": fc14.price_upper,
                    "baseline": last_modal,
                    "arrivalsForecast": fc14.arrivals_forecast,
                }
            )

    # Format drivers into ShapReason shape expected by UI
    shap_reasons = []
    if fc_target and fc_target.drivers:
        for d in fc_target.drivers:
            shap_reasons.append(
                {
                    "feature": d.get("label", d.get("feature", "")),
                    "impactRs": d.get("contribution", 0),
                    "direction": d.get("direction", "neutral"),
                    "explanation": fc_target.sentences,
                }
            )

    return {
        "mandi_id": mandi.id,
        "crop": crop,
        "horizon": horizon_val,
        "eligible": True,
        "unit": "₹/q",
        "data_freshness": safe_fmt_date(fc_target.data_freshness) if fc_target else safe_fmt_date(last_date),
        "reliability": fc_target.reliability if fc_target else None,
        "model_name": fc_target.model_name if fc_target else None,
        "baseline_type": fc_target.price_baseline_type if fc_target else None,
        "model_label": format_model_label(fc_target.model_name, fc_target.price_baseline_type) if fc_target else None,
        "lower_bound": fc_target.price_lower if fc_target else None,
        "median": fc_target.price_median if fc_target else None,
        "upper_bound": fc_target.price_upper if fc_target else None,
        "arrivals_forecast": fc_target.arrivals_forecast if fc_target else None,
        "arrivals_lower": fc_target.arrivals_lower if fc_target else None,
        "arrivals_upper": fc_target.arrivals_upper if fc_target else None,
        "arrivals_model_name": fc_target.arrivals_model_name if fc_target else None,
        "arrivals_baseline_type": fc_target.arrivals_baseline_type if fc_target else None,
        "arrivals_reliability": fc_target.arrivals_reliability if fc_target else None,
        "arrivals_interval_reason": fc_target.arrivals_interval_reason if fc_target else None,
        "series": series,
        "shap_reasons": shap_reasons,
        "sentences": fc_target.sentences if fc_target else {},
        "is_mock": False,
    }


class BhavCheckRequest(BaseModel):
    crop: str
    mandi_id: str
    quantity_q: float = 10.0
    offer_inr_per_q: float
    sale_point: Literal["farm", "mandi", "village"] = "farm"
    lang: Literal["en", "hi", "mr"] = "en"
    quality: Literal["good", "average", "poor"] = "average"
    transport_per_q: float | None = None
    commission_pct: float | None = None
    handling_per_q: float | None = None
    shrinkage_pct: float | None = None


@router.post("/bhav-check")
def bhav_check_post(payload: BhavCheckRequest, db: Session = Depends(get_db)):
    return evaluate_bhav_check(
        db=db,
        crop=payload.crop,
        mandi_id=payload.mandi_id,
        quantity_q=payload.quantity_q,
        offer_inr_per_q=payload.offer_inr_per_q,
        sale_point=payload.sale_point,
        lang=payload.lang,
        quality=payload.quality,
        transport_per_q=payload.transport_per_q,
        commission_pct=payload.commission_pct,
        handling_per_q=payload.handling_per_q,
        shrinkage_pct=payload.shrinkage_pct,
    )


@router.get("/bhav-check")
def bhav_check_get(
    crop: str = Query("onion"),
    mandi_id: str = Query("pune"),
    quantity_q: float = Query(10.0),
    offer_inr_per_q: float = Query(...),
    sale_point: Literal["farm", "mandi", "village"] = Query("farm"),
    lang: Literal["en", "hi", "mr"] = Query("en"),
    quality: Literal["good", "average", "poor"] = Query("average"),
    db: Session = Depends(get_db),
):
    return evaluate_bhav_check(
        db=db,
        crop=crop,
        mandi_id=mandi_id,
        quantity_q=quantity_q,
        offer_inr_per_q=offer_inr_per_q,
        sale_point=sale_point,
        lang=lang,
        quality=quality,
    )


@router.get("/trust-ledger")
def trust_ledger(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=50),
    db: Session = Depends(get_db),
):
    last_date = db.query(func.max(Price.date)).scalar()
    return {
        "items": [],
        "page": page,
        "limit": limit,
        "total": 0,
        "next": None,
        "beat_baseline_pct": None,
        "interval_coverage_pct": None,
        "forecasts_scored": 0,
        "data_freshness": safe_fmt_date(last_date),
        "is_mock": False,
    }
