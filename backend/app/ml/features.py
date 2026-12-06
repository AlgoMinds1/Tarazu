"""
Shared dataset & feature builder for both training/backtesting and nightly serving.
Rules:
- Primary-variety series only per (mandi_id, crop).
- Strictly chronological: no future data in any feature (no leakage).
- Missing reports are never forward-filled or interpolated.
- Calendar-day targets at t+7 and t+14; missing target dates remain NaN.
"""
import numpy as np
import pandas as pd
from sqlalchemy.orm import Session

from app.models import Arrival, Event, Mandi, Price, Weather

BASE_FEATURES = [
    "price_lag_1r",
    "price_lag_2r",
    "price_lag_3r",
    "price_diff_1r",
    "price_roll_7d",
    "price_roll_14d",
    "price_std_7d",
    "arr_log",
    "arr_log_lag_1r",
    "arr_log_roll_7d",
    "arr_log_roll_14d",
    "arr_is_outlier",
    "days_since_last_report",
    "price_changed_flag",
    "day_of_week",
    "month",
]

WEATHER_FEATURES = [
    "temp_max_c",
    "temp_min_c",
    "rain_mm",
    "rain_7d_sum",
]

EVENT_FEATURES = [
    "event_festival",
    "event_fasting",
    "event_policy",
]


def build_mandi_crop_dataset(
    db: Session,
    mandi_id: str,
    crop: str,
    horizons: tuple[int, ...] = (7, 14),
) -> tuple[pd.DataFrame, list[str]]:
    """
    Build one feature+target DataFrame per (mandi_id, crop) on reported dates only.
    Returns (df, neighbour_feature_cols).
    """
    crop = crop.strip().lower()

    # 1. Load primary-variety prices
    p_rows = (
        db.query(Price)
        .filter(Price.mandi_id == mandi_id, Price.crop == crop, Price.is_primary_variety.is_(True))
        .order_by(Price.date.asc())
        .all()
    )
    if not p_rows:
        return pd.DataFrame(), []

    df = pd.DataFrame(
        [
            {
                "date": pd.Timestamp(r.date),
                "mandi_id": r.mandi_id,
                "crop": r.crop,
                "variety": r.variety,
                "modal_price": float(r.modal_price),
                "days_since_last_report": float(r.days_since_last_report) if r.days_since_last_report is not None else np.nan,
                "price_changed_flag": float(int(r.price_changed_flag)) if r.price_changed_flag is not None else np.nan,
            }
            for r in p_rows
        ]
    )
    # Deduplicate by date if multiple grades ever existed (keep first/Local)
    df = df.drop_duplicates(subset=["date"]).sort_values("date").reset_index(drop=True)

    # 2. Load primary-variety arrivals
    a_rows = (
        db.query(Arrival)
        .filter(Arrival.mandi_id == mandi_id, Arrival.crop == crop, Arrival.is_primary_variety.is_(True))
        .order_by(Arrival.date.asc())
        .all()
    )
    a_df = pd.DataFrame(
        [
            {
                "date": pd.Timestamp(r.date),
                "arrival_quintals": float(r.arrival_quintals),
                "arr_is_outlier": float(int(r.is_outlier)),
            }
            for r in a_rows
        ]
    ).drop_duplicates(subset=["date"])

    df = df.merge(a_df, on="date", how="left")
    df["arr_log"] = np.log1p(df["arrival_quintals"].clip(lower=0.0))

    # 3. Price & arrival lags (by reported days) and calendar rolling means (strictly <= t)
    df["price_lag_1r"] = df["modal_price"].shift(1)
    df["price_lag_2r"] = df["modal_price"].shift(2)
    df["price_lag_3r"] = df["modal_price"].shift(3)
    df["price_diff_1r"] = df["modal_price"] - df["price_lag_1r"]
    df["arr_log_lag_1r"] = df["arr_log"].shift(1)

    df = df.set_index("date")
    df["price_roll_7d"] = df["modal_price"].rolling("7D", min_periods=1).mean()
    df["price_roll_14d"] = df["modal_price"].rolling("14D", min_periods=1).mean()
    df["price_std_7d"] = df["modal_price"].rolling("7D", min_periods=2).std().fillna(0.0)
    df["arr_log_roll_7d"] = df["arr_log"].rolling("7D", min_periods=1).mean()
    df["arr_log_roll_14d"] = df["arr_log"].rolling("14D", min_periods=1).mean()
    df = df.reset_index()

    # Calendar features
    df["day_of_week"] = df["date"].dt.dayofweek.astype(float)
    df["month"] = df["date"].dt.month.astype(float)

    # 4. Weather at mandi coordinates (backward-looking 7d rain sum)
    w_rows = (
        db.query(Weather)
        .filter(Weather.mandi_id == mandi_id)
        .order_by(Weather.date.asc())
        .all()
    )
    if w_rows:
        w_df = pd.DataFrame(
            [
                {
                    "date": pd.Timestamp(w.date),
                    "temp_max_c": w.temp_max_c,
                    "temp_min_c": w.temp_min_c,
                    "rain_mm": w.rain_mm if w.rain_mm is not None else 0.0,
                }
                for w in w_rows
            ]
        ).set_index("date").sort_index()
        w_df["rain_7d_sum"] = w_df["rain_mm"].rolling("7D", min_periods=1).sum()
        w_df = w_df.reset_index()
        df = df.merge(w_df, on="date", how="left")
    else:
        for col in WEATHER_FEATURES:
            df[col] = np.nan

    # 5. Event flags on date t (affecting this crop or all crops)
    events = db.query(Event).all()
    df["event_festival"] = 0.0
    df["event_fasting"] = 0.0
    df["event_policy"] = 0.0
    for ev in events:
        affected = [c.lower() for c in (ev.crops_affected or [])]
        if affected and crop not in affected:
            continue
        start_ts = pd.Timestamp(ev.date)
        end_ts = pd.Timestamp(ev.end_date) if ev.end_date else start_ts
        mask = (df["date"] >= start_ts) & (df["date"] <= end_ts)
        cat = ev.category.strip().lower()
        if cat == "festival":
            df.loc[mask, "event_festival"] = 1.0
        elif cat == "fasting":
            df.loc[mask, "event_fasting"] = 1.0
        elif cat == "policy":
            df.loc[mask, "event_policy"] = 1.0

    # 6. Neighbour-market arrivals (separate feature group, strictly <= t via merge_asof backward)
    nbr_cols: list[str] = []
    nbr_mandis = db.query(Mandi).filter(Mandi.is_neighbour_only.is_(True)).order_by(Mandi.id).all()
    for nm in nbr_mandis:
        na_rows = (
            db.query(Arrival)
            .filter(Arrival.mandi_id == nm.id, Arrival.crop == crop, Arrival.is_primary_variety.is_(True))
            .order_by(Arrival.date.asc())
            .all()
        )
        if not na_rows:
            continue
        na_df = pd.DataFrame(
            [
                {
                    "date": pd.Timestamp(r.date),
                    f"nbr_{nm.id}_arr_log": float(np.log1p(max(0.0, r.arrival_quintals))),
                }
                for r in na_rows
            ]
        ).drop_duplicates(subset=["date"]).set_index("date").sort_index()
        col_log = f"nbr_{nm.id}_arr_log"
        col_7d = f"nbr_{nm.id}_arr_log_7d"
        na_df[col_7d] = na_df[col_log].rolling("7D", min_periods=1).mean()
        na_df = na_df.reset_index()

        df = pd.merge_asof(
            df.sort_values("date"),
            na_df.sort_values("date"),
            on="date",
            direction="backward",
            tolerance=pd.Timedelta("3D"),
        )
        nbr_cols.extend([col_log, col_7d])

    # 7. Exact calendar-day targets at t + h (no forward-fill if t + h was not reported)
    price_by_date = df.set_index("date")["modal_price"].to_dict()
    arr_by_date = df.set_index("date")["arrival_quintals"].to_dict()
    for h in horizons:
        target_dates = df["date"] + pd.Timedelta(days=h)
        df[f"target_price_h{h}"] = target_dates.map(price_by_date)
        df[f"target_arr_h{h}"] = target_dates.map(arr_by_date)

    return df.sort_values("date").reset_index(drop=True), nbr_cols
