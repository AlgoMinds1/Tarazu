"""
Step 4b: Residual-target LightGBM & Ridge + shrunk baseline (Onion only).
- Price targets: delta = y(t+h) - modal_price(t), log_ratio = log(y(t+h) / modal_price(t))
- Arrivals target: log_ratio_ma7 = log((arr(t+h) + 1) / (arr_roll_7d + 1))
- Baselines: naive, ma7, shrunk (last + 0.5 * (ma7 - last))
- Decision gate: mark ML win only if overall WAPE < best baseline WAPE AND folds_won > n_folds / 2
  (and n_folds >= 10, max_train_rows >= 100). Otherwise model_name = "baseline".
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
    compute_metrics,
    get_report_path,
)
from app.ml.baselines import predict_baselines  # noqa: E402
from app.ml.features import (  # noqa: E402
    BASE_FEATURES,
    EVENT_FEATURES,
    WEATHER_FEATURES,
    build_mandi_crop_dataset,
)
from app.ml.train_eval import fit_predict_lgbm, fit_predict_ridge  # noqa: E402
from app.models import BacktestResult, Mandi  # noqa: E402


def eval_baseline_folds(
    df: pd.DataFrame,
    folds: list[tuple[pd.Timestamp, pd.DataFrame, pd.DataFrame]],
    target: str,
    h: int,
    mase_scale: float,
) -> dict[str, dict]:
    origin_col = "modal_price" if target == "price" else "arrival_quintals"
    t_col = f"target_{'price' if target == 'price' else 'arr'}_h{h}"
    preds = predict_baselines(df, target)
    preds["shrunk"] = preds["naive"] + 0.5 * (preds["ma7"] - preds["naive"])

    out = {}
    for b_name, pred_s in preds.items():
        y_trues, y_preds, y_origs = [], [], []
        for _, _, test_sub in folds:
            y_trues.append(test_sub[t_col].values.astype(float))
            y_preds.append(pred_s.loc[test_sub.index].values.astype(float))
            y_origs.append(test_sub[origin_col].values.astype(float))
        cat_true = np.concatenate(y_trues)
        cat_pred = np.concatenate(y_preds)
        cat_orig = np.concatenate(y_origs)
        out[b_name] = {
            "metrics": compute_metrics(cat_true, cat_pred, cat_orig, mase_scale),
            "pred_series": pred_s,
        }
    return out


def run_step4b(crop: str = "onion") -> tuple[list[dict], list[dict], list[str]]:
    db = SessionLocal()
    run_dt = date.today()
    summary_rows: list[dict] = []
    ablation_rows: list[dict] = []
    event_counts_lines: list[str] = []

    try:
        mandis = (
            db.query(Mandi)
            .filter(Mandi.is_neighbour_only.is_(False))
            .order_by(Mandi.id)
            .all()
        )
        eligible_mandis = [m for m in mandis if crop in (m.eligible_crops or [])]

        for m in eligible_mandis:
            df, nbr_cols = build_mandi_crop_dataset(db, m.id, crop, horizons=HORIZONS)
            if df.empty:
                continue

            # Add raw 7d rolling arrival mean (strictly <= t) for arrivals log_ratio_ma7
            arr_s = df.set_index("date")["arrival_quintals"].sort_index()
            df["arr_roll_7d"] = arr_s.rolling("7D", min_periods=1).mean().reset_index(drop=True)

            # Event counts per mandi
            n_fest = int(df["event_festival"].sum())
            n_fast = int(df["event_fasting"].sum())
            n_pol = int(df["event_policy"].sum())
            n_any = int(((df["event_festival"] + df["event_fasting"] + df["event_policy"]) > 0).sum())
            event_counts_lines.append(
                f"- **{m.id}** ({len(df)} rows): any_event={n_any}, festival={n_fest}, fasting={n_fast}, policy={n_pol}"
            )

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

                for h in HORIZONS:
                    t_col = f"target_{'price' if target == 'price' else 'arr'}_h{h}"

                    # Build identical chronological folds
                    folds: list[tuple[pd.Timestamp, pd.DataFrame, pd.DataFrame]] = []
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
                            assert (train_sub["date"] + pd.Timedelta(days=h) <= train_end).all()
                            assert (test_sub["date"] > train_end).all()
                            folds.append((train_end, train_sub, test_sub))
                        fold_idx += 1

                    if not folds:
                        continue

                    mase_scales = []
                    for train_end, _, _ in folds:
                        tr_series = df.loc[df["date"] <= train_end, origin_col].dropna().values
                        if len(tr_series) > 1:
                            mase_scales.append(float(np.mean(np.abs(np.diff(tr_series)))))
                    mase_scale = float(np.mean(mase_scales)) if mase_scales else 0.0
                    avg_train_rows = int(round(np.mean([len(tr) for _, tr, _ in folds])))
                    max_train_rows = max(len(tr) for _, tr, _ in folds)

                    # 1. Baselines (naive, ma7, shrunk)
                    base_eval = eval_baseline_folds(df, folds, target, h, mase_scale)
                    for b_name, b_data in base_eval.items():
                        rec = {
                            "run_date": run_dt,
                            "mandi_id": m.id,
                            "crop": crop,
                            "target": target,
                            "horizon_days": h,
                            "model_name": b_name,
                            "feature_set": "none",
                            "n_folds": len(folds),
                            "n_test_rows": sum(len(te) for _, _, te in folds),
                            **b_data["metrics"],
                            "interval_coverage": None,
                            "interval_width": None,
                            "notes": "Step 4b baseline",
                        }
                        stmt = insert(BacktestResult).values(**rec).on_conflict_do_update(
                            constraint="uq_backtest_natural",
                            set_={k: v for k, v in rec.items() if k != "run_date"},
                        )
                        db.execute(stmt)

                    best_base_name = min(base_eval.keys(), key=lambda k: base_eval[k]["metrics"]["wape"] or 9e9)
                    best_base_metrics = base_eval[best_base_name]["metrics"]
                    best_base_series = base_eval[best_base_name]["pred_series"]

                    # 2. Residual ML models
                    # Price: lgbm_delta (5 ablations), lgbm_log_ratio (all), ridge_delta (base, all), ridge_log_ratio (all)
                    # Arrivals: lgbm_arr_log_ratio (5 ablations), ridge_arr_log_ratio (base, all)
                    if target == "price":
                        configs = (
                            [("lgbm_delta", "delta", fs) for fs in feature_sets]
                            + [("lgbm_log_ratio", "log_ratio", "all")]
                            + [("ridge_delta", "delta", "base"), ("ridge_delta", "delta", "all")]
                            + [("ridge_log_ratio", "log_ratio", "all")]
                        )
                    else:
                        configs = (
                            [("lgbm_arr_log_ratio", "arr_log_ratio", fs) for fs in feature_sets]
                            + [("ridge_arr_log_ratio", "arr_log_ratio", "base"), ("ridge_arr_log_ratio", "arr_log_ratio", "all")]
                        )

                    candidates = []
                    for model_label, mode, fs_name in configs:
                        cols = feature_sets[fs_name]
                        y_trues, y_preds, y_origs = [], [], []
                        folds_won = 0

                        for _, train_sub, test_sub in folds:
                            X_tr = train_sub[cols]
                            X_te = test_sub[cols]
                            y_tr_true = train_sub[t_col].values.astype(float)
                            y_te_true = test_sub[t_col].values.astype(float)
                            orig_tr = train_sub[origin_col].values.astype(float)
                            orig_te = test_sub[origin_col].values.astype(float)

                            if mode == "delta":
                                y_fit = y_tr_true - orig_tr
                            elif mode == "log_ratio":
                                y_fit = np.log(np.clip(y_tr_true, 1.0, None) / np.clip(orig_tr, 1.0, None))
                            else:  # arr_log_ratio
                                ma7_tr = train_sub["arr_roll_7d"].values.astype(float)
                                y_fit = np.log((np.clip(y_tr_true, 0.0, None) + 1.0) / (np.clip(ma7_tr, 0.0, None) + 1.0))

                            if model_label.startswith("lgbm"):
                                pred_res = fit_predict_lgbm(X_tr, y_fit, X_te)
                            else:
                                pred_res = fit_predict_ridge(X_tr, y_fit, X_te)

                            if mode == "delta":
                                pred = np.clip(orig_te + pred_res, 0.0, None)
                            elif mode == "log_ratio":
                                pred = np.clip(orig_te * np.exp(np.clip(pred_res, -2.0, 2.0)), 0.0, None)
                            else:
                                ma7_te = test_sub["arr_roll_7d"].values.astype(float)
                                pred = np.clip((np.clip(ma7_te, 0.0, None) + 1.0) * np.exp(np.clip(pred_res, -3.0, 3.0)) - 1.0, 0.0, None)

                            b_fold = best_base_series.loc[test_sub.index].values.astype(float)
                            denom = float(np.sum(np.abs(y_te_true)))
                            m_wape = float(np.sum(np.abs(y_te_true - pred)) / denom) if denom > 0 else 9e9
                            b_wape = float(np.sum(np.abs(y_te_true - b_fold)) / denom) if denom > 0 else 9e9
                            if m_wape < b_wape:
                                folds_won += 1

                            y_trues.append(y_te_true)
                            y_preds.append(pred)
                            y_origs.append(orig_te)

                        cat_true = np.concatenate(y_trues)
                        cat_pred = np.concatenate(y_preds)
                        cat_orig = np.concatenate(y_origs)
                        metrics = compute_metrics(cat_true, cat_pred, cat_orig, mase_scale)

                        rec = {
                            "run_date": run_dt,
                            "mandi_id": m.id,
                            "crop": crop,
                            "target": target,
                            "horizon_days": h,
                            "model_name": model_label,
                            "feature_set": fs_name,
                            "n_folds": len(folds),
                            "n_test_rows": len(cat_true),
                            **metrics,
                            "interval_coverage": None,
                            "interval_width": None,
                            "notes": f"folds_won={folds_won}/{len(folds)}; avg_train={avg_train_rows}; max_train={max_train_rows}",
                        }
                        stmt = insert(BacktestResult).values(**rec).on_conflict_do_update(
                            constraint="uq_backtest_natural",
                            set_={k: v for k, v in rec.items() if k != "run_date"},
                        )
                        db.execute(stmt)
                        row_info = {**rec, "folds_won": folds_won}
                        ablation_rows.append(row_info)
                        candidates.append(row_info)

                    # Decision gate across all residual candidates vs best baseline
                    best_ml = min(candidates, key=lambda r: r["wape"] if r["wape"] is not None else 9e9)
                    n_f = len(folds)
                    fw = best_ml["folds_won"]
                    w_ml = best_ml["wape"]
                    w_base = best_base_metrics["wape"]

                    if n_f < 10 or max_train_rows < 100:
                        decision = "low confidence, baseline only"
                        served_model = "baseline"
                    elif w_ml is not None and w_base is not None and w_ml < w_base and fw > n_f / 2:
                        decision = f"{best_ml['model_name']}({best_ml['feature_set']}) wins"
                        served_model = best_ml["model_name"]
                    else:
                        decision = "Baseline wins"
                        served_model = "baseline"

                    summary_rows.append(
                        {
                            "mandi_id": m.id,
                            "target": target,
                            "horizon_days": h,
                            "n_folds": n_f,
                            "avg_train": avg_train_rows,
                            "max_train": max_train_rows,
                            "best_ml_label": f"{best_ml['model_name']}({best_ml['feature_set']})",
                            "ml_wape": w_ml,
                            "ml_mae": best_ml["mae"],
                            "best_base_name": best_base_name,
                            "base_wape": w_base,
                            "base_mae": best_base_metrics["mae"],
                            "folds_won": fw,
                            "served_model": served_model,
                            "decision": decision,
                        }
                    )

        db.commit()
    finally:
        db.close()

    append_step4b_report(crop, summary_rows, ablation_rows, event_counts_lines)
    return summary_rows, ablation_rows, event_counts_lines


def append_step4b_report(
    crop: str,
    summary_rows: list[dict],
    ablation_rows: list[dict],
    event_counts_lines: list[str],
) -> None:
    report_path = get_report_path(crop)
    existing = report_path.read_text(encoding="utf-8") if report_path.exists() else ""
    marker = "\n---\n\n## Step 4b:"
    if marker in existing:
        existing = existing.split(marker)[0]

    lines = [
        "",
        "---",
        "",
        f"## Step 4b: Residual LightGBM, Ridge & Shrunk Baseline ({crop.title()})",
        "",
        "### Event Flag Counts (`== 1`) per Mandi",
        *event_counts_lines,
        "",
        "### Decision Gate Table (Best Residual ML vs Best Baseline `{naive, ma7, shrunk}`)",
        "",
        "| Mandi | Target | Horizon | Train (Avg/Max) | Best ML Candidate | ML WAPE | ML MAE | Best Baseline | Base WAPE | Base MAE | Folds Won | Served `model_name` | Decision |",
        "| :--- | :--- | ---: | ---: | :--- | ---: | ---: | :--- | ---: | ---: | ---: | :--- | :--- |",
    ]
    for s in summary_rows:
        lines.append(
            f"| {s['mandi_id']} | {s['target']} | {s['horizon_days']}d | {s['avg_train']}/{s['max_train']} | "
            f"{s['best_ml_label']} | {s['ml_wape']*100:.1f}% | {s['ml_mae']:.2f} | "
            f"{s['best_base_name']} | {s['base_wape']*100:.1f}% | {s['base_mae']:.2f} | "
            f"{s['folds_won']}/{s['n_folds']} | `{s['served_model']}` | **{s['decision']}** |"
        )

    lines.extend(
        [
            "",
            "### Step 4b Residual Ablation (WAPE)",
            "",
            "| Mandi | Target | Horizon | Ridge `base` | Ridge `all` | LGBM `base` | LGBM `+weather` | LGBM `+events` | LGBM `+neighbour` | LGBM `all` | LGBM `log_ratio(all)` |",
            "| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
        ]
    )
    by_key: dict[tuple[str, str, int], dict[tuple[str, str], float]] = {}
    for r in ablation_rows:
        by_key.setdefault((r["mandi_id"], r["target"], r["horizon_days"]), {})[(r["model_name"], r["feature_set"])] = r["wape"]

    for (mandi_id, target, h), vals in sorted(by_key.items()):
        main_lgb = "lgbm_delta" if target == "price" else "lgbm_arr_log_ratio"
        main_rdg = "ridge_delta" if target == "price" else "ridge_arr_log_ratio"

        def fmt(m: str, fs: str) -> str:
            v = vals.get((m, fs))
            return f"{v*100:.1f}%" if v is not None else "—"

        lines.append(
            f"| {mandi_id} | {target} | {h}d | {fmt(main_rdg, 'base')} | {fmt(main_rdg, 'all')} | "
            f"{fmt(main_lgb, 'base')} | {fmt(main_lgb, 'base+weather')} | {fmt(main_lgb, 'base+events')} | "
            f"{fmt(main_lgb, 'base+neighbour')} | {fmt(main_lgb, 'all')} | "
            f"{fmt('lgbm_log_ratio', 'all') if target == 'price' else '—'} |"
        )

    report_path.write_text(existing.rstrip() + "\n" + "\n".join(lines) + "\n", encoding="utf-8")
    print(f"Updated {report_path} with Step 4b results.")


if __name__ == "__main__":
    summary, _, ev_lines = run_step4b("onion")
    print("\nEVENT COUNTS:")
    for line in ev_lines:
        print(line)
    print("\nDECISION GATE:")
    for s in summary:
        print(
            f"{s['mandi_id']:10s} | {s['target']:8s} | {s['horizon_days']:2d}d | "
            f"{s['best_ml_label']:28s}={s['ml_wape']*100:5.1f}% vs {s['best_base_name']:6s}={s['base_wape']*100:5.1f}% | "
            f"won {s['folds_won']}/{s['n_folds']} | served={s['served_model']:18s} | {s['decision']}"
        )
