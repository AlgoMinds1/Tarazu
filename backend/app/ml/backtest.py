"""
Rolling-origin expanding-window backtest for baselines (Step 3).
Saves results to Postgres table `backtest_results` and `backend/reports/backtest.md`.
"""
import sys
from datetime import date
from pathlib import Path

import numpy as np
import pandas as pd
from sqlalchemy.dialects.postgresql import insert

BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.db import SessionLocal  # noqa: E402
from app.ml.baselines import predict_baselines, seasonal_naive_available  # noqa: E402
from app.ml.features import build_mandi_crop_dataset  # noqa: E402
from app.models import BacktestResult, Mandi  # noqa: E402

def get_report_path(crop: str) -> Path:
    return BACKEND_DIR / "reports" / ("backtest.md" if crop == "onion" else f"backtest_{crop}.md")


REPORT_PATH = BACKEND_DIR / "reports" / "backtest.md"
HORIZONS = (7, 14)
TARGETS = ("price", "arrivals")
MIN_TRAIN_DAYS = 120
STEP_DAYS = 14
TEST_DAYS = 14


def compute_metrics(y_true: np.ndarray, y_pred: np.ndarray, y_origin: np.ndarray, mase_scale: float) -> dict:
    err = y_true - y_pred
    abs_err = np.abs(err)
    mae = float(np.mean(abs_err))
    rmse = float(np.sqrt(np.mean(err ** 2)))
    denom = float(np.sum(np.abs(y_true)))
    wape = float(np.sum(abs_err) / denom) if denom > 0 else None
    mase = float(mae / mase_scale) if mase_scale and mase_scale > 0 else None
    unchanged_share = float(np.mean(y_true == y_origin))
    return {
        "mae": round(mae, 2),
        "rmse": round(rmse, 2),
        "wape": round(wape, 4) if wape is not None else None,
        "mase": round(mase, 3) if mase is not None else None,
        "unchanged_share": round(unchanged_share, 4),
    }


def run_rolling_backtest(crop: str = "onion") -> list[dict]:
    db = SessionLocal()
    run_dt = date.today()
    all_results: list[dict] = []
    history_notes: list[str] = []

    try:
        mandis = (
            db.query(Mandi)
            .filter(Mandi.is_neighbour_only.is_(False))
            .order_by(Mandi.id)
            .all()
        )
        eligible_mandis = [m for m in mandis if crop in (m.eligible_crops or [])]

        for m in eligible_mandis:
            df, _ = build_mandi_crop_dataset(db, m.id, crop, horizons=HORIZONS)
            if df.empty:
                continue

            first_dt = df["date"].min()
            last_dt = df["date"].max()
            span_days = (last_dt - first_dt).days
            s_ok, s_msg = seasonal_naive_available(df)
            history_notes.append(
                f"- **{m.id}** (`{df['variety'].iloc[0]}`): {len(df)} reported days, "
                f"{first_dt.date()} to {last_dt.date()} ({span_days}d span). Seasonal-naive: {s_msg}"
            )

            for target in TARGETS:
                origin_col = "modal_price" if target == "price" else "arrival_quintals"
                preds = predict_baselines(df, target)

                for h in HORIZONS:
                    t_col = f"target_{'price' if target == 'price' else 'arr'}_h{h}"

                    # Build expanding-window folds
                    fold_idx = 0
                    fold_rows: dict[str, list[pd.DataFrame]] = {"naive": [], "ma7": []}
                    mase_scales: list[float] = []
                    n_folds = 0

                    while True:
                        train_end = first_dt + pd.Timedelta(days=MIN_TRAIN_DAYS + fold_idx * STEP_DAYS)
                        test_end = train_end + pd.Timedelta(days=TEST_DAYS)
                        if train_end >= last_dt - pd.Timedelta(days=h):
                            break

                        # Strict no-leakage: training targets must also fall <= train_end
                        train_mask = (df["date"] + pd.Timedelta(days=h) <= train_end) & df[t_col].notna()
                        test_mask = (df["date"] > train_end) & (df["date"] <= test_end) & df[t_col].notna()

                        train_sub = df.loc[train_mask]
                        test_sub = df.loc[test_mask]

                        if len(train_sub) >= 15 and len(test_sub) > 0:
                            n_folds += 1
                            # In-sample 1-step naive MAE on training reported series
                            tr_series = df.loc[df["date"] <= train_end, origin_col].dropna().values
                            if len(tr_series) > 1:
                                mase_scales.append(float(np.mean(np.abs(np.diff(tr_series)))))

                            for model_name, pred_series in preds.items():
                                sub = pd.DataFrame(
                                    {
                                        "y_true": test_sub[t_col].values,
                                        "y_pred": pred_series.loc[test_sub.index].values,
                                        "y_origin": test_sub[origin_col].values,
                                    }
                                )
                                fold_rows[model_name].append(sub)

                        fold_idx += 1

                    mase_scale = float(np.mean(mase_scales)) if mase_scales else 0.0
                    for model_name in ("naive", "ma7"):
                        if not fold_rows[model_name]:
                            rec = {
                                "run_date": run_dt,
                                "mandi_id": m.id,
                                "crop": crop,
                                "target": target,
                                "horizon_days": h,
                                "model_name": model_name,
                                "feature_set": "none",
                                "n_folds": 0,
                                "n_test_rows": 0,
                                "mae": None,
                                "rmse": None,
                                "wape": None,
                                "mase": None,
                                "unchanged_share": None,
                                "interval_coverage": None,
                                "interval_width": None,
                                "notes": f"Insufficient span ({span_days}d) for 120d train + {h}d horizon.",
                            }
                        else:
                            cat = pd.concat(fold_rows[model_name], ignore_index=True)
                            metrics = compute_metrics(
                                cat["y_true"].values,
                                cat["y_pred"].values,
                                cat["y_origin"].values,
                                mase_scale,
                            )
                            rec = {
                                "run_date": run_dt,
                                "mandi_id": m.id,
                                "crop": crop,
                                "target": target,
                                "horizon_days": h,
                                "model_name": model_name,
                                "feature_set": "none",
                                "n_folds": n_folds,
                                "n_test_rows": len(cat),
                                **metrics,
                                "interval_coverage": None,
                                "interval_width": None,
                                "notes": "Expanding window (min_train=120d, step=14d); seasonal-naive skipped (<2y).",
                            }

                        stmt = insert(BacktestResult).values(**rec).on_conflict_do_update(
                            constraint="uq_backtest_natural",
                            set_={k: v for k, v in rec.items() if k != "run_date"},
                        )
                        db.execute(stmt)
                        all_results.append(rec)

        db.commit()
    finally:
        db.close()

    write_markdown_report(crop, all_results, history_notes)
    return all_results


def write_markdown_report(crop: str, results: list[dict], history_notes: list[str]) -> None:
    report_path = get_report_path(crop)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        f"# Rolling-Origin Baseline Backtest Report ({crop.title()})",
        "",
        "## Data Span & Seasonal-Naive Check",
        *history_notes,
        "",
        "## Backtest Configuration",
        "- **Split**: Expanding window, chronological (`min_train = 120` calendar days, `step = 14` days, `test = 14` days).",
        "- **Targets**: Exact calendar-day modal price (₹/q) and arrivals (quintals) at `t + 7` and `t + 14`. Missing target dates are skipped (no forward-fill).",
        "- **Seasonal-naive**: Skipped (dataset spans ≤ 365 days; requires ≥ 730 days).",
        "",
        "## Results (Baselines Only)",
        "",
        "| Mandi | Target | Horizon | Model | Folds | Test Rows | MAE | RMSE | WAPE | MASE | Unchanged Share |",
        "| :--- | :--- | ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for r in results:
        mae = f"{r['mae']:.2f}" if r["mae"] is not None else "null"
        rmse = f"{r['rmse']:.2f}" if r["rmse"] is not None else "null"
        wape = f"{r['wape'] * 100:.1f}%" if r["wape"] is not None else "null"
        mase = f"{r['mase']:.3f}" if r["mase"] is not None else "null"
        unch = f"{r['unchanged_share'] * 100:.1f}%" if r["unchanged_share"] is not None else "null"
        lines.append(
            f"| {r['mandi_id']} | {r['target']} | {r['horizon_days']}d | {r['model_name']} | "
            f"{r['n_folds']} | {r['n_test_rows']} | {mae} | {rmse} | {wape} | {mase} | {unch} |"
        )
    report_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Saved report to {report_path}")


if __name__ == "__main__":
    run_rolling_backtest("onion")
