"""
Step 4: LightGBM direct models + Ridge sanity check + feature ablation.
Uses the exact same rolling-origin folds as baselines (backtest.py).
Saves results to Postgres `backtest_results` and appends Step 4 tables to `reports/backtest.md`.
"""
import sys
from datetime import date
from pathlib import Path

import lightgbm as lgb
import numpy as np
import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sqlalchemy.dialects.postgresql import insert

BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.db import SessionLocal  # noqa: E402
from app.ml.backtest import (  # noqa: E402
    HORIZONS,
    MIN_TRAIN_DAYS,
    REPORT_PATH,
    STEP_DAYS,
    TARGETS,
    TEST_DAYS,
    compute_metrics,
    run_rolling_backtest,
)
from app.ml.baselines import predict_baselines  # noqa: E402
from app.ml.features import (  # noqa: E402
    BASE_FEATURES,
    EVENT_FEATURES,
    WEATHER_FEATURES,
    build_mandi_crop_dataset,
)
from app.models import BacktestResult, Mandi  # noqa: E402


def fit_predict_lgbm(
    X_tr: pd.DataFrame,
    y_tr: np.ndarray,
    X_te: pd.DataFrame,
) -> np.ndarray:
    """Fit small regularized LightGBM with chronological early stopping (last 20% of train)."""
    split_idx = max(1, int(len(X_tr) * 0.8))
    X_fit, y_fit = X_tr.iloc[:split_idx], y_tr[:split_idx]
    X_val, y_val = X_tr.iloc[split_idx:], y_tr[split_idx:]

    model = lgb.LGBMRegressor(
        n_estimators=400,
        learning_rate=0.05,
        num_leaves=12,
        min_child_samples=20,
        colsample_bytree=0.8,
        subsample=0.8,
        subsample_freq=1,
        reg_alpha=1.0,
        reg_lambda=1.0,
        random_state=42,
        verbose=-1,
    )
    if len(X_val) >= 5:
        model.fit(
            X_fit,
            y_fit,
            eval_set=[(X_val, y_val)],
            callbacks=[lgb.early_stopping(stopping_rounds=25, verbose=False)],
        )
    else:
        model.fit(X_tr, y_tr)
    return model.predict(X_te)


def fit_predict_ridge(
    X_tr: pd.DataFrame,
    y_tr: np.ndarray,
    X_te: pd.DataFrame,
) -> np.ndarray:
    """Simple Ridge sanity check on the same compact features."""
    pipe = make_pipeline(
        SimpleImputer(strategy="median"),
        StandardScaler(),
        Ridge(alpha=10.0),
    )
    pipe.fit(X_tr, y_tr)
    return pipe.predict(X_te)


def run_step4_ablation(crop: str = "onion") -> tuple[list[dict], list[dict], list[str]]:
    # Ensure baseline rows exist and baseline markdown is fresh
    baseline_results = run_rolling_backtest(crop)
    base_lookup = {
        (r["mandi_id"], r["target"], r["horizon_days"], r["model_name"]): r
        for r in baseline_results
    }

    db = SessionLocal()
    run_dt = date.today()
    ablation_rows: list[dict] = []
    summary_rows: list[dict] = []
    used_features_info: list[str] = []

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

            feature_sets = {
                "base": BASE_FEATURES,
                "base+weather": BASE_FEATURES + WEATHER_FEATURES,
                "base+events": BASE_FEATURES + EVENT_FEATURES,
                "base+neighbour": BASE_FEATURES + nbr_cols,
                "all": BASE_FEATURES + WEATHER_FEATURES + EVENT_FEATURES + nbr_cols,
            }
            if not used_features_info:
                used_features_info = [
                    f"- **base** ({len(BASE_FEATURES)}): {', '.join(BASE_FEATURES)}",
                    f"- **weather** ({len(WEATHER_FEATURES)}): {', '.join(WEATHER_FEATURES)}",
                    f"- **events** ({len(EVENT_FEATURES)}): {', '.join(EVENT_FEATURES)}",
                    f"- **neighbour** ({len(nbr_cols)}): {', '.join(nbr_cols)}",
                ]

            first_dt = df["date"].min()
            last_dt = df["date"].max()

            for target in TARGETS:
                origin_col = "modal_price" if target == "price" else "arrival_quintals"
                base_preds = predict_baselines(df, target)

                for h in HORIZONS:
                    t_col = f"target_{'price' if target == 'price' else 'arr'}_h{h}"

                    # Best baseline from Step 3
                    b_naive = base_lookup[(m.id, target, h, "naive")]
                    b_ma7 = base_lookup[(m.id, target, h, "ma7")]
                    best_base = b_naive if (b_naive["wape"] or 9e9) <= (b_ma7["wape"] or 9e9) else b_ma7
                    best_base_name = best_base["model_name"]

                    # Collect fold indices once (identical to Step 3)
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
                            # Leakage assertions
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

                    # Evaluate Ridge on 'base' + LightGBM on all 5 ablation feature sets
                    eval_configs = [("ridge", "base")] + [("lightgbm", fs) for fs in feature_sets]
                    lgbm_all_rec = None

                    for model_name, fs_name in eval_configs:
                        cols = feature_sets[fs_name]
                        y_trues, y_preds, y_origins = [], [], []
                        folds_won = 0

                        for _, train_sub, test_sub in folds:
                            X_tr = train_sub[cols]
                            X_te = test_sub[cols]
                            y_tr_raw = train_sub[t_col].values.astype(float)
                            y_te_raw = test_sub[t_col].values.astype(float)

                            if target == "arrivals":
                                y_tr_fit = np.log1p(np.clip(y_tr_raw, 0.0, None))
                            else:
                                y_tr_fit = y_tr_raw

                            if model_name == "lightgbm":
                                pred = fit_predict_lgbm(X_tr, y_tr_fit, X_te)
                            else:
                                pred = fit_predict_ridge(X_tr, y_tr_fit, X_te)

                            if target == "arrivals":
                                pred = np.clip(np.expm1(pred), 0.0, None)
                            else:
                                pred = np.clip(pred, 0.0, None)

                            # Compare fold WAPE against best baseline on this exact fold
                            b_pred_fold = base_preds[best_base_name].loc[test_sub.index].values
                            denom = float(np.sum(np.abs(y_te_raw)))
                            m_wape = float(np.sum(np.abs(y_te_raw - pred)) / denom) if denom > 0 else 9e9
                            b_wape = float(np.sum(np.abs(y_te_raw - b_pred_fold)) / denom) if denom > 0 else 9e9
                            if m_wape < b_wape:
                                folds_won += 1

                            y_trues.append(y_te_raw)
                            y_preds.append(pred)
                            y_origins.append(test_sub[origin_col].values.astype(float))

                        cat_true = np.concatenate(y_trues)
                        cat_pred = np.concatenate(y_preds)
                        cat_orig = np.concatenate(y_origins)
                        metrics = compute_metrics(cat_true, cat_pred, cat_orig, mase_scale)

                        rec = {
                            "run_date": run_dt,
                            "mandi_id": m.id,
                            "crop": crop,
                            "target": target,
                            "horizon_days": h,
                            "model_name": model_name,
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
                        ablation_rows.append({**rec, "folds_won": folds_won, "avg_train": avg_train_rows, "max_train": max_train_rows})

                        if model_name == "lightgbm" and fs_name == "all":
                            lgbm_all_rec = ablation_rows[-1]

                    # Decision summary for LightGBM (all features) vs best baseline
                    if lgbm_all_rec is not None:
                        n_f = lgbm_all_rec["n_folds"]
                        fw = lgbm_all_rec["folds_won"]
                        w_lgb = lgbm_all_rec["wape"]
                        w_base = best_base["wape"]
                        if n_f < 10 or max_train_rows < 100:
                            status = "low confidence, baseline only"
                        elif w_lgb is not None and w_base is not None and w_lgb < w_base and fw > n_f / 2:
                            status = "LightGBM wins"
                        else:
                            status = "Baseline wins"

                        summary_rows.append(
                            {
                                "mandi_id": m.id,
                                "target": target,
                                "horizon_days": h,
                                "n_folds": n_f,
                                "avg_train": avg_train_rows,
                                "max_train": max_train_rows,
                                "lgbm_wape": w_lgb,
                                "lgbm_mae": lgbm_all_rec["mae"],
                                "best_base_name": best_base_name,
                                "best_base_wape": w_base,
                                "best_base_mae": best_base["mae"],
                                "folds_won": fw,
                                "status": status,
                            }
                        )

        db.commit()
    finally:
        db.close()

    append_step4_to_report(summary_rows, ablation_rows, used_features_info)
    return summary_rows, ablation_rows, used_features_info


def append_step4_to_report(
    summary_rows: list[dict],
    ablation_rows: list[dict],
    used_features_info: list[str],
) -> None:
    existing = REPORT_PATH.read_text(encoding="utf-8")
    lines = [
        "",
        "---",
        "",
        "## Step 4: LightGBM Direct Models & Feature Ablation (Onion)",
        "",
        "### Leakage & Split Verification",
        "- **Chronological folds only**: Identical expanding-window folds as baselines (`min_train = 120d`, `step = 14d`, `test = 14d`), `shuffle=False`.",
        "- **Per-fold assertion passed**: `max(train_origin + horizon) <= train_end < min(test_origin)` for every fold.",
        "- **Early stopping**: Last 20% chronological slice inside `train_sub` (`num_leaves=12`, `min_child_samples=20`, `lr=0.05`, `colsample_bytree=0.8`, `subsample=0.8`).",
        "- **Arrivals target**: Trained on `log1p(arrival_quintals)` and inverted via `expm1` for MAE/WAPE in quintals.",
        "",
        "### Compact Feature Sets Used",
        *used_features_info,
        "",
        "### LightGBM (`all` features) vs Best Baseline",
        "",
        "| Mandi | Target | Horizon | Train Rows (Avg/Max) | LightGBM WAPE | LightGBM MAE | Best Baseline | Baseline WAPE | Baseline MAE | Folds Won | Decision |",
        "| :--- | :--- | ---: | ---: | ---: | ---: | :--- | ---: | ---: | ---: | :--- |",
    ]
    for s in summary_rows:
        lines.append(
            f"| {s['mandi_id']} | {s['target']} | {s['horizon_days']}d | {s['avg_train']}/{s['max_train']} | "
            f"{s['lgbm_wape']*100:.1f}% | {s['lgbm_mae']:.2f} | {s['best_base_name']} | "
            f"{s['best_base_wape']*100:.1f}% | {s['best_base_mae']:.2f} | {s['folds_won']}/{s['n_folds']} | **{s['status']}** |"
        )

    lines.extend(
        [
            "",
            "### Feature Ablation & Ridge Sanity Check (WAPE)",
            "",
            "| Mandi | Target | Horizon | Ridge (`base`) | LGBM `base` | LGBM `+weather` | LGBM `+events` | LGBM `+neighbour` | LGBM `all` |",
            "| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
        ]
    )
    by_key: dict[tuple[str, str, int], dict[tuple[str, str], float]] = {}
    for r in ablation_rows:
        k = (r["mandi_id"], r["target"], r["horizon_days"])
        by_key.setdefault(k, {})[(r["model_name"], r["feature_set"])] = r["wape"]

    for (mandi_id, target, h), vals in sorted(by_key.items()):
        def fmt(m: str, fs: str) -> str:
            v = vals.get((m, fs))
            return f"{v*100:.1f}%" if v is not None else "null"

        lines.append(
            f"| {mandi_id} | {target} | {h}d | {fmt('ridge', 'base')} | {fmt('lightgbm', 'base')} | "
            f"{fmt('lightgbm', 'base+weather')} | {fmt('lightgbm', 'base+events')} | "
            f"{fmt('lightgbm', 'base+neighbour')} | {fmt('lightgbm', 'all')} |"
        )

    REPORT_PATH.write_text(existing.rstrip() + "\n" + "\n".join(lines) + "\n", encoding="utf-8")
    print(f"Updated {REPORT_PATH} with Step 4 results.")


if __name__ == "__main__":
    summary, _, _ = run_step4_ablation("onion")
    for s in summary:
        print(
            f"{s['mandi_id']:12s} | {s['target']:8s} | {s['horizon_days']:2d}d | "
            f"LGBM={s['lgbm_wape']*100:5.1f}% vs {s['best_base_name']:5s}={s['best_base_wape']*100:5.1f}% | "
            f"won {s['folds_won']}/{s['n_folds']} | {s['status']}"
        )
