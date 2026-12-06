from datetime import date
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Arrival, Mandi, Price

router = APIRouter(prefix="/api/v1", tags=["v1"])


def fmt_date(d: date | None) -> str | None:
    if d is None:
        return None
    return d.strftime("%-d %b %Y") if hasattr(d, "strftime") else str(d)


def safe_fmt_date(d: date | None) -> str | None:
    if d is None:
        return None
    return f"{d.day} {d.strftime('%b %Y')}"


def get_mandi_crop_snapshot(db: Session, mandi: Mandi, crop: str) -> dict:
    """Return latest reported price & arrival for a mandi x crop (no forward-fill)."""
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
    return {
        "latest_modal_price": latest_price.modal_price if latest_price else None,
        "latest_arrivals_q": latest_arr.arrival_quintals if latest_arr else None,
        "last_date": latest_price.date if latest_price else None,
        "primary_variety": latest_price.variety if latest_price else None,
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
        }
        if snap["last_date"] and (max_freshness is None or snap["last_date"] > max_freshness):
            max_freshness = snap["last_date"]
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
                "predicted7dMedian": {},
                "predicted7dLower": {},
                "predicted7dUpper": {},
                "arrivalsTodayQ": {crop: snap["latest_arrivals_q"]} if eligible else {},
                "arrivalsAnomalyZ": {},
                "dpi": {},
                "pressureLabel": None,
                "reliability": None,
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
            "lower_bound": None,
            "median": None,
            "upper_bound": None,
            "series": [],
            "shap_reasons": [],
            "is_mock": False,
        }

    # Phase 3 returns real historical primary-variety series; Phase 4 adds ML forecast rows.
    hist_prices = (
        db.query(Price)
        .filter(
            Price.mandi_id == mandi.id,
            Price.crop == crop,
            Price.is_primary_variety.is_(True),
        )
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

    last_date = hist_prices[-1].date if hist_prices else None
    series = [
        {
            "date": safe_fmt_date(p.date),
            "actual": p.modal_price,
            "arrivalsActual": arr_map.get(p.date),
        }
        for p in hist_prices
    ]

    return {
        "mandi_id": mandi.id,
        "crop": crop,
        "horizon": horizon_val,
        "eligible": True,
        "unit": "₹/q",
        "data_freshness": safe_fmt_date(last_date),
        "reliability": None,  # Populated in Phase 4 after model backtest
        "lower_bound": None,
        "median": None,
        "upper_bound": None,
        "series": series,
        "shap_reasons": [],
        "is_mock": False,
    }


class BhavCheckRequest(BaseModel):
    crop: str
    mandi_id: str
    quantity_q: float
    offer_inr_per_q: float
    sale_point: Literal["farm", "mandi"] = "farm"
    lang: Literal["en", "hi", "mr"] = "en"


@router.post("/bhav-check")
def bhav_check(payload: BhavCheckRequest, db: Session = Depends(get_db)):
    crop = payload.crop.strip().lower()
    mandi = db.query(Mandi).filter(Mandi.id == payload.mandi_id).first()
    if not mandi:
        raise HTTPException(status_code=404, detail=f"Mandi '{payload.mandi_id}' not found")

    eligible = (not mandi.is_neighbour_only) and (crop in (mandi.eligible_crops or []))
    if not eligible:
        return {
            "eligible": False,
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
            "reliability": None,
            "data_freshness": None,
            "unit": "₹/q",
            "is_mock": False,
        }

    last_date = (
        db.query(func.max(Price.date))
        .filter(Price.mandi_id == mandi.id, Price.crop == crop, Price.is_primary_variety.is_(True))
        .scalar()
    )

    # Phase 4 will populate calibrated forecasts & verdicts; Phase 3 does not invent numbers.
    return {
        "eligible": True,
        "status": "unavailable until models are ready",
        "verdict": None,
        "verdict_label": None,
        "fair_take_home_inr_q": None,
        "gap_inr_q": None,
        "gap_total_inr": None,
        "best_mandi_id": None,
        "best_mandi_name": None,
        "best_mandi_distance_km": None,
        "wait_advice": None,
        "reason_sentence": "unavailable until models are ready",
        "reliability": None,
        "data_freshness": safe_fmt_date(last_date),
        "unit": "₹/q",
        "is_mock": False,
    }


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
