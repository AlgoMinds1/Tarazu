"""
Step 8: Idempotent nightly precompute job.
Writes 7d and 14d price & arrival forecasts, conformal bounds, reliability,
baseline types, rule-based drivers, model_name, and data_freshness to
`forecasts` and `forecast_log` (source='live').
"""
import sys
from datetime import date, timedelta
from pathlib import Path

import numpy as np
import pandas as pd
from sqlalchemy.dialects.postgresql import insert

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.db import SessionLocal  # noqa: E402
from app.ml.baselines import predict_baselines  # noqa: E402
from app.ml.explain import build_rule_drivers  # noqa: E402
from app.ml.features import (  # noqa: E402
    BASE_FEATURES,
    EVENT_FEATURES,
    WEATHER_FEATURES,
    build_mandi_crop_dataset,
)
from app.ml.train_eval import fit_predict_lgbm, fit_predict_ridge  # noqa: E402
from app.models import BacktestResult, Forecast, ForecastLog, Mandi  # noqa: E402

HORIZONS = (7, 14)


def classify_reliability(cov: float | None, mean_width: float | None, median: float) -> tuple[str, float | None]:
    """
    Classify reliability from measured backtest coverage and width / median ratio:
    - high:   0.75 <= cov <= 0.90 AND width / median < 0.25
    - medium: 0.70 <= cov <= 0.95 AND width / median < 0.50
    - low:    anything else
    """
    if cov is None or mean_width is None or median <= 0:
        return "low", None
    ratio = round(mean_width / median, 4)
    if 0.75 <= cov <= 0.90 and ratio < 0.25:
        return "high", ratio
    if 0.70 <= cov <= 0.95 and ratio < 0.50:
        return "medium", ratio
    return "low", ratio


def run_nightly(crop: str = "onion", made_on: date | None = None) -> tuple[int, int]:
    db = SessionLocal()
    made_on = made_on or date.today()

    try:
        latest_run = (
            db.query(BacktestResult.run_date)
            .filter(BacktestResult.crop == crop, BacktestResult.model_name.like("served_%"))
            .order_by(BacktestResult.run_date.desc())
            .first()
        )
        if not latest_run:
            raise RuntimeError("No served gate decisions in backtest_results. Run conformal.py first.")
        ref_date = latest_run[0]

        gate_rows = (
            db.query(BacktestResult)
            .filter(
                BacktestResult.crop == crop,
                BacktestResult.run_date == ref_date,
                BacktestResult.model_name.like("served_%"),
            )
            .all()
        )
        gate_map = {(r.mandi_id, r.target, r.horizon_days): r for r in gate_rows}

        raw_rows = (
            db.query(BacktestResult)
            .filter(BacktestResult.crop == crop, BacktestResult.run_date == ref_date)
            .all()
        )
        raw_map: dict[tuple[str, str, int], list[BacktestResult]] = {}
        for r in raw_rows:
            if not r.model_name.startswith("served_"):
                raw_map.setdefault((r.mandi_id, r.target, r.horizon_days), []).append(r)

        mandis = (
            db.query(Mandi)
            .filter(Mandi.is_neighbour_only.is_(False))
            .order_by(Mandi.id)
            .all()
        )
        eligible_mandis = [m for m in mandis if crop in (m.eligible_crops or [])]

        n_written = 0
        for m in eligible_mandis:
            df, nbr_cols = build_mandi_crop_dataset(db, m.id, crop, horizons=HORIZONS)
            if df.empty:
                continue

            arr_s = df.set_index("date")["arrival_quintals"].sort_index()
            df["arr_roll_7d"] = arr_s.rolling("7D", min_periods=1).mean().reset_index(drop=True)
            df["arr_roll_14d"] = arr_s.rolling("14D", min_periods=1).mean().reset_index(drop=True)

            feature_sets = {
                "base": BASE_FEATURES,
                "base+weather": BASE_FEATURES + WEATHER_FEATURES,
                "base+events": BASE_FEATURES + EVENT_FEATURES,
                "base+neighbour": BASE_FEATURES + nbr_cols,
                "all": BASE_FEATURES + WEATHER_FEATURES + EVENT_FEATURES + nbr_cols,
            }

            p_preds = predict_baselines(df, "price")
            p_preds["shrunk"] = p_preds["naive"] + 0.5 * (p_preds["ma7"] - p_preds["naive"])
            a_preds = predict_baselines(df, "arrivals")
            a_preds["shrunk"] = a_preds["naive"] + 0.5 * (a_preds["ma7"] - a_preds["naive"])

            last_row = df.iloc[-1]
            data_freshness: date = last_row["date"].date()
            variety = str(last_row["variety"])
            arr_roll_14d = float(last_row["arr_roll_14d"]) if pd.notna(last_row["arr_roll_14d"]) else None

            for h in HORIZONS:
                p_gate = gate_map.get((m.id, "price", h))
                a_gate = gate_map.get((m.id, "arrivals", h))
                if not p_gate or not a_gate:
                    continue

                # Price forecast & reliability
                p_model_name = p_gate.model_name.replace("served_", "")
                p_cands = [r for r in raw_map.get((m.id, "price", h), []) if r.model_name in ("naive", "ma7", "shrunk") and r.wape is not None]
                best_p_base = min(p_cands, key=lambda r: r.wape).model_name if p_cands else "naive"
                p_baseline_type = best_p_base if p_model_name == "baseline" else None
                p_impl = best_p_base if p_model_name == "baseline" else p_model_name
                p_median = round(float(p_preds[best_p_base].iloc[-1]), 1)

                p_half_w = float(p_gate.interval_width / 2.0) if p_gate.interval_width else round(p_median * 0.15, 1)
                p_lower = max(0.0, round(p_median - p_half_w, 1))
                p_upper = round(p_median + p_half_w, 1)
                p_rel, p_ratio = classify_reliability(p_gate.interval_coverage, p_gate.interval_width, p_median)

                # Arrivals forecast & reliability
                a_model_name = a_gate.model_name.replace("served_", "")
                a_cands = [r for r in raw_map.get((m.id, "arrivals", h), []) if r.model_name in ("naive", "ma7", "shrunk") and r.wape is not None]
                best_a_base = min(a_cands, key=lambda r: r.wape).model_name if a_cands else "ma7"
                a_baseline_type = best_a_base if a_model_name == "baseline" else None

                if a_model_name == "lightgbm" or a_model_name.startswith("ridge"):
                    fs = a_gate.feature_set if a_gate.feature_set in feature_sets else "base"
                    cols = feature_sets[fs]
                    t_col = f"target_arr_h{h}"
                    train_sub = df.loc[df[t_col].notna()].sort_values("date")
                    ma7_tr = train_sub["arr_roll_7d"].values.astype(float)
                    y_fit = np.log((np.clip(train_sub[t_col].values.astype(float), 0.0, None) + 1.0) / (np.clip(ma7_tr, 0.0, None) + 1.0))
                    if a_model_name == "lightgbm":
                        pred_res = fit_predict_lgbm(train_sub[cols], y_fit, df.iloc[[-1]][cols])[0]
                    else:
                        pred_res = fit_predict_ridge(train_sub[cols], y_fit, df.iloc[[-1]][cols])[0]
                    ma7_te = float(last_row["arr_roll_7d"])
                    a_median = round(float(np.clip((max(0.0, ma7_te) + 1.0) * np.exp(np.clip(pred_res, -3.0, 3.0)) - 1.0, 0.0, None)), 1)
                else:
                    a_median = round(float(a_preds[best_a_base].iloc[-1]), 1)

                a_rel, a_ratio = classify_reliability(a_gate.interval_coverage, a_gate.interval_width, a_median)
                if a_rel == "low":
                    a_lower = None
                    a_upper = None
                    a_reason = "low reliability"
                else:
                    a_half_w = float(a_gate.interval_width / 2.0) if a_gate.interval_width else round(a_median * 0.30, 1)
                    a_lower = max(0.0, round(a_median - a_half_w, 1))
                    a_upper = round(a_median + a_half_w, 1)
                    a_reason = None

                expl = build_rule_drivers(db, last_row, arr_roll_14d, crop, h)

                fc_rec = {
                    "mandi_id": m.id,
                    "crop": crop,
                    "horizon_days": h,
                    "made_on": made_on,
                    "variety": variety,
                    "price_lower": p_lower,
                    "price_median": p_median,
                    "price_upper": p_upper,
                    "arrivals_forecast": a_median,
                    "arrivals_lower": a_lower,
                    "arrivals_upper": a_upper,
                    "arrivals_model_name": a_model_name,
                    "price_baseline_type": p_baseline_type,
                    "arrivals_baseline_type": a_baseline_type,
                    "arrivals_reliability": a_rel,
                    "arrivals_interval_reason": a_reason,
                    "price_width_ratio": p_ratio,
                    "arrivals_width_ratio": a_ratio,
                    "drivers": expl["drivers"],
                    "sentences": expl["sentences"],
                    "model_name": p_model_name,
                    "model_impl": p_impl,
                    "reliability": p_rel,
                    "data_freshness": data_freshness,
                }
                stmt_fc = insert(Forecast).values(**fc_rec).on_conflict_do_update(
                    constraint="uq_forecasts_natural",
                    set_={k: v for k, v in fc_rec.items() if k not in ("mandi_id", "crop", "horizon_days", "made_on")},
                )
                db.execute(stmt_fc)

                log_rec = {
                    "mandi_id": m.id,
                    "crop": crop,
                    "horizon_days": h,
                    "made_on": made_on,
                    "target_date": made_on + timedelta(days=h),
                    "source": "live",
                    "variety": variety,
                    "price_lower": p_lower,
                    "price_median": p_median,
                    "price_upper": p_upper,
                    "arrivals_forecast": a_median,
                    "model_name": p_model_name,
                    "data_freshness": data_freshness,
                }
                stmt_log = insert(ForecastLog).values(**log_rec).on_conflict_do_update(
                    constraint="uq_forecast_log_natural",
                    set_={k: v for k, v in log_rec.items() if k not in ("mandi_id", "crop", "horizon_days", "made_on", "source")},
                )
                db.execute(stmt_log)
                n_written += 1

        db.commit()
        fc_total = db.query(Forecast).count()
        log_total = db.query(ForecastLog).count()
        print(f"Nightly precompute complete ({crop}): {n_written} upserted | forecasts={fc_total}, forecast_log={log_total}")
        return fc_total, log_total
    finally:
        db.close()


if __name__ == "__main__":
    crops = sys.argv[1:] if len(sys.argv) > 1 else ["onion", "tomato", "potato"]
    for c in crops:
        run_nightly(c)
