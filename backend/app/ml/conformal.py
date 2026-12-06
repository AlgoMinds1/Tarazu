"""
Step 7 (Decision Gate) + Step 5 (Rolling Split-Conformal Intervals) for Onion.
- Gate: Serve ML (LightGBM or Ridge) only if:
    1) ml_wape <= best_base_wape * 0.97 (>= 3% relative reduction)
    2) folds_won > n_folds / 2
    3) n_folds >= 10 and max_train_rows >= 100
  Otherwise serve the best baseline (model_name = "baseline").
- Conformal: Split-conformal on relative residuals |actual - forecast| / forecast,
  using only residuals from earlier folds (rolling, no leakage). Pools across
  other mandis (same target & horizon, strictly earlier dates) when < 30 past residuals.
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
from app.ml.backtest import (  # noqa: E402
    HORIZONS,
    MIN_TRAIN_DAYS,
    STEP_DAYS,
    TARGETS,
    TEST_DAYS,
    get_report_path,
)
from app.ml.baselines import predict_baselines  # noqa: E402
from app.ml.features import (  # noqa: E402
    BASE_FEATURES,
    EVENT_FEATURES,
    WEATHER_FEATURES,
    build_mandi_crop_dataset,
)
from app.ml.train_eval import fit_predict_lgbm  # noqa: E402
from app.models import BacktestResult, Mandi  # noqa: E402

NOMINAL_COVERAGE = 0.80
RELATIVE_WIN_THRESHOLD = 0.97  # >= 3% relative lower WAPE


def run_step7_and_conformal(crop: str = "onion") -> list[dict]:
    db = SessionLocal()
    run_dt = date.today()

    try:
        # 1. Load Step 4b backtest_results from DB for latest run_date
        latest_run = (
            db.query(BacktestResult.run_date)
            .filter(BacktestResult.crop == crop)
            .order_by(BacktestResult.run_date.desc())
            .first()
        )
        if not latest_run:
            raise RuntimeError("No backtest_results found. Run train_residual.py first.")
        ref_date = latest_run[0]

        rows = (
            db.query(BacktestResult)
            .filter(BacktestResult.crop == crop, BacktestResult.run_date == ref_date)
            .all()
        )

        # Group by (mandi_id, target, horizon_days)
        grouped: dict[tuple[str, str, int], list[BacktestResult]] = {}
        for r in rows:
            grouped.setdefault((r.mandi_id, r.target, r.horizon_days), []).append(r)

        # 2. Apply Step 7 gate
        gate_decisions: dict[tuple[str, str, int], dict] = {}
        for key, candidates in sorted(grouped.items()):
            baselines = [c for c in candidates if c.model_name in ("naive", "ma7", "shrunk") and c.wape is not None]
            mls = [c for c in candidates if c.model_name not in ("naive", "ma7", "shrunk") and c.wape is not None]

            best_base = min(baselines, key=lambda c: c.wape)
            best_ml = min(mls, key=lambda c: c.wape) if mls else None

            # Parse folds_won and max_train from notes
            n_folds = best_base.n_folds
            folds_won = 0
            max_train = 0
            if best_ml and best_ml.notes:
                for part in best_ml.notes.split(";"):
                    part = part.strip()
                    if part.startswith("folds_won="):
                        folds_won = int(part.split("=")[1].split("/")[0])
                    elif part.startswith("max_train="):
                        max_train = int(part.split("=")[1])

            rel_ok = (
                best_ml is not None
                and best_base.wape > 0
                and best_ml.wape <= best_base.wape * RELATIVE_WIN_THRESHOLD
            )
            folds_ok = folds_won > (n_folds / 2.0)
            size_ok = n_folds >= 10 and max_train >= 100

            if rel_ok and folds_ok and size_ok:
                served_model_name = "lightgbm" if best_ml.model_name.startswith("lgbm") else best_ml.model_name
                served_impl = best_ml.model_name
                served_fs = best_ml.feature_set
                served_wape = best_ml.wape
                served_mae = best_ml.mae
                reason = f"Beat {best_base.model_name} by {(1 - best_ml.wape / best_base.wape)*100:.1f}% ({folds_won}/{n_folds} folds)"
            else:
                served_model_name = "baseline"
                served_impl = best_base.model_name
                served_fs = "none"
                served_wape = best_base.wape
                served_mae = best_base.mae
                if not size_ok:
                    reason = f"Low confidence ({n_folds} folds); using {best_base.model_name}"
                elif not rel_ok:
                    reason = f"ML did not beat {best_base.model_name} by >=3% rel; using {best_base.model_name}"
                else:
                    reason = f"ML won {folds_won}/{n_folds} folds (<=50%); using {best_base.model_name}"

            gate_decisions[key] = {
                "mandi_id": key[0],
                "target": key[1],
                "horizon_days": key[2],
                "served_model_name": served_model_name,
                "served_impl": served_impl,
                "served_fs": served_fs,
                "served_wape": served_wape,
                "served_mae": served_mae,
                "best_base_name": best_base.model_name,
                "best_base_wape": best_base.wape,
                "n_folds": n_folds,
                "reason": reason,
            }

        # 3. Generate per-fold out-of-sample predictions for the SERVED model of each mandi-target-horizon
        mandis = (
            db.query(Mandi)
            .filter(Mandi.is_neighbour_only.is_(False))
            .order_by(Mandi.id)
            .all()
        )
        eligible_mandis = [m for m in mandis if crop in (m.eligible_crops or [])]

        # Store fold residuals per (mandi_id, target, h) -> list of (test_end_ts, y_true, y_pred)
        fold_preds_store: dict[tuple[str, str, int], list[tuple[pd.Timestamp, np.ndarray, np.ndarray]]] = {}

        for m in eligible_mandis:
            df, nbr_cols = build_mandi_crop_dataset(db, m.id, crop, horizons=HORIZONS)
            if df.empty:
                continue
            arr_s = df.set_index("date")["arrival_quintals"].sort_index()
            df["arr_roll_7d"] = arr_s.rolling("7D", min_periods=1).mean().reset_index(drop=True)

            feature_sets = {
                "base": BASE_FEATURES,
                "base+weather": BASE_FEATURES + WEATHER_FEATURES,
                "base+events": BASE_FEATURES + EVENT_FEATURES,
                "base+neighbour": BASE_FEATURES + nbr_cols,
                "all": BASE_FEATURES + WEATHER_FEATURES + EVENT_FEATURES + nbr_cols,
            }
            first_dt = df["date"].min()
            last_dt = df["date"].max()

            for target in TARGETS:
                origin_col = "modal_price" if target == "price" else "arrival_quintals"
                base_preds = predict_baselines(df, target)
                base_preds["shrunk"] = base_preds["naive"] + 0.5 * (base_preds["ma7"] - base_preds["naive"])

                for h in HORIZONS:
                    key = (m.id, target, h)
                    dec = gate_decisions[key]
                    t_col = f"target_{'price' if target == 'price' else 'arr'}_h{h}"

                    fold_list = []
                    fold_idx = 0
                    while True:
                        train_end = first_dt + pd.Timedelta(days=MIN_TRAIN_DAYS + fold_idx * STEP_DAYS)
                        test_end = train_end + pd.Timedelta(days=TEST_DAYS)
                        if train_end >= last_dt - pd.Timedelta(days=h):
                            break

                        train_mask = (df["date"] + pd.Timedelta(days=h) <= train_end) & df[t_col].notna()
                        test_mask = (df["date"] > train_end) & (df["date"] <= test_end) & df[t_col].notna()
                        train_sub = df.loc[train_mask].sort_values("date")
                        test_sub = df.loc[test_mask].sort_values("date")

                        if len(train_sub) >= 15 and len(test_sub) > 0:
                            y_te = test_sub[t_col].values.astype(float)
                            if dec["served_model_name"] == "baseline":
                                y_hat = base_preds[dec["served_impl"]].loc[test_sub.index].values.astype(float)
                            else:
                                # lgbm_arr_log_ratio
                                cols = feature_sets[dec["served_fs"]]
                                y_tr_true = train_sub[t_col].values.astype(float)
                                ma7_tr = train_sub["arr_roll_7d"].values.astype(float)
                                y_fit = np.log((np.clip(y_tr_true, 0.0, None) + 1.0) / (np.clip(ma7_tr, 0.0, None) + 1.0))
                                pred_res = fit_predict_lgbm(train_sub[cols], y_fit, test_sub[cols])
                                ma7_te = test_sub["arr_roll_7d"].values.astype(float)
                                y_hat = np.clip((np.clip(ma7_te, 0.0, None) + 1.0) * np.exp(np.clip(pred_res, -3.0, 3.0)) - 1.0, 0.0, None)

                            fold_list.append((test_end, y_te, y_hat))
                        fold_idx += 1

                    fold_preds_store[key] = fold_list

        # 4. Rolling split-conformal intervals (strictly earlier folds, pool across mandis if < 30)
        final_rows: list[dict] = []
        for key, dec in sorted(gate_decisions.items()):
            mandi_id, target, h = key
            fold_list = fold_preds_store.get(key, [])

            own_past_res: list[float] = []
            covered_flags: list[bool] = []
            widths: list[float] = []
            pooled_used = False

            for f_i, (test_end, y_te, y_hat) in enumerate(fold_list):
                if f_i == 0:
                    # Record fold 0 residuals for future folds, cannot evaluate without prior residuals
                    res = np.abs(y_te - y_hat) / np.maximum(y_hat, 1.0)
                    own_past_res.extend(res.tolist())
                    continue

                calib_res = list(own_past_res)
                if len(calib_res) < 30:
                    # Pool strictly earlier residuals from other mandis (same target & horizon, test_end <= current train_end)
                    curr_train_end = test_end - pd.Timedelta(days=TEST_DAYS)
                    for other_key, other_folds in fold_preds_store.items():
                        if other_key[0] != mandi_id and other_key[1] == target and other_key[2] == h:
                            for o_end, o_yte, o_yhat in other_folds:
                                if o_end <= curr_train_end:
                                    o_res = np.abs(o_yte - o_yhat) / np.maximum(o_yhat, 1.0)
                                    calib_res.extend(o_res.tolist())
                    pooled_used = True

                n_cal = len(calib_res)
                q_level = min(1.0, NOMINAL_COVERAGE * (1.0 + 1.0 / n_cal))
                q = float(np.quantile(calib_res, q_level))

                lower = np.maximum(0.0, y_hat * (1.0 - q))
                upper = y_hat * (1.0 + q)
                covered = (y_te >= lower) & (y_te <= upper)
                covered_flags.extend(covered.tolist())
                widths.extend((upper - lower).tolist())

                # Append current fold residuals AFTER evaluating this fold (no leakage)
                res = np.abs(y_te - y_hat) / np.maximum(y_hat, 1.0)
                own_past_res.extend(res.tolist())

            cov = float(np.mean(covered_flags)) if covered_flags else None
            mean_w = float(np.mean(widths)) if widths else None
            n_eval = len(covered_flags)

            row_out = {
                **dec,
                "conformal_test_rows": n_eval,
                "measured_coverage": cov,
                "mean_width": mean_w,
                "pooled": pooled_used,
            }
            final_rows.append(row_out)

            # Update backtest_results with served-model conformal metrics
            rec = {
                "run_date": run_dt,
                "mandi_id": mandi_id,
                "crop": crop,
                "target": target,
                "horizon_days": h,
                "model_name": f"served_{dec['served_model_name']}",
                "feature_set": dec["served_fs"],
                "n_folds": dec["n_folds"],
                "n_test_rows": n_eval,
                "mae": dec["served_mae"],
                "rmse": None,
                "wape": dec["served_wape"],
                "mase": None,
                "unchanged_share": None,
                "interval_coverage": round(cov, 4) if cov is not None else None,
                "interval_width": round(mean_w, 2) if mean_w is not None else None,
                "notes": f"{dec['reason']}; pooled_conformal={pooled_used}",
            }
            stmt = insert(BacktestResult).values(**rec).on_conflict_do_update(
                constraint="uq_backtest_natural",
                set_={k: v for k, v in rec.items() if k != "run_date"},
            )
            db.execute(stmt)

        db.commit()
    finally:
        db.close()

    append_step5_7_report(crop, final_rows)
    return final_rows


def append_step5_7_report(crop: str, final_rows: list[dict]) -> None:
    report_path = get_report_path(crop)
    existing = report_path.read_text(encoding="utf-8")
    marker = "\n---\n\n## Step 7 & Step 5:"
    if marker in existing:
        existing = existing.split(marker)[0]

    lines = [
        "",
        "---",
        "",
        f"## Step 7 & Step 5: Final Served Model & Rolling Split-Conformal Coverage ({crop.title()})",
        "",
        "- **Gate rule**: Serve ML only if `ml_wape <= best_base_wape * 0.97` (≥ 3% relative lower), `folds_won > n_folds / 2`, and `n_folds >= 10` (with `max_train >= 100`). Otherwise `model_name = \"baseline\"`.",
        "- **Conformal method**: Rolling split-conformal on relative residuals `|actual - forecast| / forecast` (nominal 80%). Uses only earlier folds; pools across other mandis (same target & horizon, strictly earlier dates) when `< 30` past residuals.",
        "",
        "| Mandi | Target | Horizon | Served `model_name` | Implementation | WAPE | MAE | Conformal Test Rows | Measured Coverage (80% target) | Mean Width | Pooled? | Gate Reason |",
        "| :--- | :--- | ---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: | :---: | :--- |",
    ]
    for r in final_rows:
        cov_s = f"{r['measured_coverage']*100:.1f}%" if r["measured_coverage"] is not None else "null"
        w_s = f"{r['mean_width']:.1f}" if r["mean_width"] is not None else "null"
        lines.append(
            f"| {r['mandi_id']} | {r['target']} | {r['horizon_days']}d | `{r['served_model_name']}` | "
            f"{r['served_impl']} | {r['served_wape']*100:.1f}% | {r['served_mae']:.2f} | "
            f"{r['conformal_test_rows']} | {cov_s} | {w_s} | {'Yes' if r['pooled'] else 'No'} | {r['reason']} |"
        )

    report_path.write_text(existing.rstrip() + "\n" + "\n".join(lines) + "\n", encoding="utf-8")
    print(f"Updated {report_path} with Step 7 & Step 5 results.")


if __name__ == "__main__":
    rows = run_step7_and_conformal("onion")
    for r in rows:
        cov_s = f"{r['measured_coverage']*100:.1f}%" if r["measured_coverage"] is not None else "null"
        print(
            f"{r['mandi_id']:10s} | {r['target']:8s} | {r['horizon_days']:2d}d | "
            f"{r['served_model_name']:8s} ({r['served_impl']:18s}) | "
            f"WAPE={r['served_wape']*100:5.1f}% | cov={cov_s:6s} | width={r['mean_width']:.1f}"
        )
