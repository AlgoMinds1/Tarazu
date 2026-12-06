# Rolling-Origin Baseline Backtest Report (Onion)

## Data Span & Seasonal-Naive Check
- **lasalgaon** (`Unhali`): 167 reported days, 2026-05-05 to 2026-12-05 (214d span). Seasonal-naive: Skipped: seasonal-naive requires >= 730 days (2 years); only 214 days exist (2026-05-05 to 2026-12-05).
- **pimpalgaon** (`Unhali`): 171 reported days, 2026-05-05 to 2026-12-05 (214d span). Seasonal-naive: Skipped: seasonal-naive requires >= 730 days (2 years); only 214 days exist (2026-05-05 to 2026-12-05).
- **pune** (`Local`): 261 reported days, 2025-12-07 to 2026-12-04 (362d span). Seasonal-naive: Skipped: seasonal-naive requires >= 730 days (2 years); only 362 days exist (2025-12-07 to 2026-12-04).
- **solapur** (`Red`): 274 reported days, 2025-12-08 to 2026-12-05 (362d span). Seasonal-naive: Skipped: seasonal-naive requires >= 730 days (2 years); only 362 days exist (2025-12-08 to 2026-12-05).
- **yeola** (`Unhali`): 129 reported days, 2026-05-06 to 2026-11-30 (208d span). Seasonal-naive: Skipped: seasonal-naive requires >= 730 days (2 years); only 208 days exist (2026-05-06 to 2026-11-30).

## Backtest Configuration
- **Split**: Expanding window, chronological (`min_train = 120` calendar days, `step = 14` days, `test = 14` days).
- **Targets**: Exact calendar-day modal price (₹/q) and arrivals (quintals) at `t + 7` and `t + 14`. Missing target dates are skipped (no forward-fill).
- **Seasonal-naive**: Skipped (dataset spans ≤ 365 days; requires ≥ 730 days).

## Results (Baselines Only)

| Mandi | Target | Horizon | Model | Folds | Test Rows | MAE | RMSE | WAPE | MASE | Unchanged Share |
| :--- | :--- | ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| lasalgaon | price | 7d | naive | 6 | 50 | 345.70 | 481.74 | 8.7% | 3.906 | 6.0% |
| lasalgaon | price | 7d | ma7 | 6 | 50 | 335.73 | 509.55 | 8.5% | 3.793 | 6.0% |
| lasalgaon | price | 14d | naive | 6 | 46 | 398.11 | 607.08 | 10.2% | 4.547 | 6.5% |
| lasalgaon | price | 14d | ma7 | 6 | 46 | 380.65 | 564.63 | 9.7% | 4.347 | 6.5% |
| lasalgaon | arrivals | 7d | naive | 6 | 50 | 967.94 | 1206.90 | 25.6% | 0.341 | 0.0% |
| lasalgaon | arrivals | 7d | ma7 | 6 | 50 | 1241.05 | 1608.08 | 32.9% | 0.437 | 0.0% |
| lasalgaon | arrivals | 14d | naive | 6 | 46 | 1672.59 | 2007.60 | 46.4% | 0.583 | 0.0% |
| lasalgaon | arrivals | 14d | ma7 | 6 | 46 | 1760.10 | 2103.61 | 48.8% | 0.613 | 0.0% |
| pimpalgaon | price | 7d | naive | 7 | 55 | 299.00 | 427.81 | 7.4% | 3.565 | 9.1% |
| pimpalgaon | price | 7d | ma7 | 7 | 55 | 319.33 | 441.02 | 7.9% | 3.808 | 9.1% |
| pimpalgaon | price | 14d | naive | 6 | 51 | 367.55 | 492.28 | 9.1% | 4.414 | 5.9% |
| pimpalgaon | price | 14d | ma7 | 6 | 51 | 349.07 | 471.62 | 8.6% | 4.192 | 5.9% |
| pimpalgaon | arrivals | 7d | naive | 7 | 55 | 2468.53 | 3266.59 | 32.4% | 0.837 | 0.0% |
| pimpalgaon | arrivals | 7d | ma7 | 7 | 55 | 2838.14 | 3364.72 | 37.2% | 0.962 | 0.0% |
| pimpalgaon | arrivals | 14d | naive | 6 | 51 | 3727.39 | 4321.60 | 50.4% | 1.244 | 0.0% |
| pimpalgaon | arrivals | 14d | ma7 | 6 | 51 | 3580.56 | 4157.51 | 48.4% | 1.195 | 0.0% |
| pune | price | 7d | naive | 17 | 142 | 140.14 | 210.88 | 7.1% | 2.514 | 15.5% |
| pune | price | 7d | ma7 | 17 | 142 | 156.84 | 214.73 | 8.0% | 2.813 | 15.5% |
| pune | price | 14d | naive | 17 | 138 | 230.07 | 301.54 | 11.4% | 4.127 | 6.5% |
| pune | price | 14d | ma7 | 17 | 138 | 242.66 | 315.53 | 12.0% | 4.352 | 6.5% |
| pune | arrivals | 7d | naive | 17 | 142 | 2297.61 | 3040.17 | 23.2% | 0.875 | 0.0% |
| pune | arrivals | 7d | ma7 | 17 | 142 | 2218.75 | 2973.81 | 22.4% | 0.845 | 0.0% |
| pune | arrivals | 14d | naive | 17 | 138 | 2349.43 | 3021.94 | 24.3% | 0.894 | 0.0% |
| pune | arrivals | 14d | ma7 | 17 | 138 | 2088.02 | 2682.13 | 21.6% | 0.795 | 0.0% |
| solapur | price | 7d | naive | 17 | 162 | 212.96 | 279.99 | 10.8% | 3.449 | 14.2% |
| solapur | price | 7d | ma7 | 17 | 162 | 223.89 | 298.42 | 11.4% | 3.626 | 14.2% |
| solapur | price | 14d | naive | 17 | 159 | 307.86 | 393.28 | 15.1% | 4.986 | 9.4% |
| solapur | price | 14d | ma7 | 17 | 159 | 331.26 | 421.56 | 16.2% | 5.365 | 9.4% |
| solapur | arrivals | 7d | naive | 17 | 162 | 5849.70 | 8135.42 | 29.9% | 0.945 | 0.0% |
| solapur | arrivals | 7d | ma7 | 17 | 162 | 5476.73 | 7690.34 | 28.0% | 0.885 | 0.0% |
| solapur | arrivals | 14d | naive | 17 | 159 | 6903.54 | 8990.59 | 35.4% | 1.116 | 0.0% |
| solapur | arrivals | 14d | ma7 | 17 | 159 | 5781.44 | 7391.22 | 29.7% | 0.934 | 0.0% |
| yeola | price | 7d | naive | 5 | 36 | 437.00 | 599.83 | 12.0% | 3.486 | 0.0% |
| yeola | price | 7d | ma7 | 5 | 36 | 403.35 | 564.34 | 11.1% | 3.217 | 0.0% |
| yeola | price | 14d | naive | 6 | 29 | 387.00 | 478.54 | 10.7% | 3.055 | 3.5% |
| yeola | price | 14d | ma7 | 6 | 29 | 383.70 | 472.97 | 10.6% | 3.029 | 3.5% |
| yeola | arrivals | 7d | naive | 5 | 36 | 1245.97 | 1523.02 | 40.8% | 0.865 | 0.0% |
| yeola | arrivals | 7d | ma7 | 5 | 36 | 1230.28 | 1465.76 | 40.3% | 0.854 | 0.0% |
| yeola | arrivals | 14d | naive | 6 | 29 | 1443.72 | 1720.09 | 46.7% | 1.016 | 3.5% |
| yeola | arrivals | 14d | ma7 | 6 | 29 | 1381.92 | 1600.99 | 44.7% | 0.973 | 3.5% |

---

## Step 4: LightGBM Direct Models & Feature Ablation (Onion)

### Leakage & Split Verification
- **Chronological folds only**: Identical expanding-window folds as baselines (`min_train = 120d`, `step = 14d`, `test = 14d`), `shuffle=False`.
- **Per-fold assertion passed**: `max(train_origin + horizon) <= train_end < min(test_origin)` for every fold.
- **Early stopping**: Last 20% chronological slice inside `train_sub` (`num_leaves=12`, `min_child_samples=20`, `lr=0.05`, `colsample_bytree=0.8`, `subsample=0.8`).
- **Arrivals target**: Trained on `log1p(arrival_quintals)` and inverted via `expm1` for MAE/WAPE in quintals.

### Compact Feature Sets Used
- **base** (16): price_lag_1r, price_lag_2r, price_lag_3r, price_diff_1r, price_roll_7d, price_roll_14d, price_std_7d, arr_log, arr_log_lag_1r, arr_log_roll_7d, arr_log_roll_14d, arr_is_outlier, days_since_last_report, price_changed_flag, day_of_week, month
- **weather** (4): temp_max_c, temp_min_c, rain_mm, rain_7d_sum
- **events** (3): event_festival, event_fasting, event_policy
- **neighbour** (4): nbr_lasalgaon_niphad_arr_log, nbr_lasalgaon_niphad_arr_log_7d, nbr_lasalgaon_vinchur_arr_log, nbr_lasalgaon_vinchur_arr_log_7d

### LightGBM (`all` features) vs Best Baseline

| Mandi | Target | Horizon | Train Rows (Avg/Max) | LightGBM WAPE | LightGBM MAE | Best Baseline | Baseline WAPE | Baseline MAE | Folds Won | Decision |
| :--- | :--- | ---: | ---: | ---: | ---: | :--- | ---: | ---: | ---: | :--- |
| lasalgaon | price | 7d | 113/137 | 29.4% | 1163.60 | ma7 | 8.5% | 335.73 | 1/6 | **low confidence, baseline only** |
| lasalgaon | price | 14d | 104/124 | 37.9% | 1482.73 | ma7 | 9.7% | 380.65 | 0/6 | **low confidence, baseline only** |
| lasalgaon | arrivals | 7d | 113/137 | 115.1% | 4347.71 | naive | 25.6% | 967.94 | 0/6 | **low confidence, baseline only** |
| lasalgaon | arrivals | 14d | 104/124 | 164.3% | 5928.77 | naive | 46.4% | 1672.59 | 0/6 | **low confidence, baseline only** |
| pimpalgaon | price | 7d | 119/145 | 24.6% | 996.81 | naive | 7.4% | 299.00 | 2/7 | **low confidence, baseline only** |
| pimpalgaon | price | 14d | 109/131 | 30.1% | 1212.79 | ma7 | 8.6% | 349.07 | 1/6 | **low confidence, baseline only** |
| pimpalgaon | arrivals | 7d | 119/145 | 121.3% | 9257.95 | naive | 32.4% | 2468.53 | 0/7 | **low confidence, baseline only** |
| pimpalgaon | arrivals | 14d | 109/131 | 129.7% | 9592.59 | ma7 | 48.4% | 3580.56 | 0/6 | **low confidence, baseline only** |
| pune | price | 7d | 144/212 | 35.8% | 705.24 | naive | 7.1% | 140.14 | 1/17 | **Baseline wins** |
| pune | price | 14d | 136/201 | 39.2% | 790.43 | naive | 11.4% | 230.07 | 1/17 | **Baseline wins** |
| pune | arrivals | 7d | 144/212 | 26.1% | 2589.04 | ma7 | 22.4% | 2218.75 | 5/17 | **Baseline wins** |
| pune | arrivals | 14d | 136/201 | 35.1% | 3402.14 | ma7 | 21.6% | 2088.02 | 4/17 | **Baseline wins** |
| solapur | price | 7d | 151/224 | 41.4% | 812.35 | naive | 10.8% | 212.96 | 2/17 | **Baseline wins** |
| solapur | price | 14d | 146/223 | 44.1% | 899.02 | naive | 15.1% | 307.86 | 3/17 | **Baseline wins** |
| solapur | arrivals | 7d | 151/224 | 61.4% | 12014.95 | ma7 | 28.0% | 5476.73 | 3/17 | **Baseline wins** |
| solapur | arrivals | 14d | 146/223 | 63.5% | 12373.79 | ma7 | 29.7% | 5781.44 | 3/17 | **Baseline wins** |
| yeola | price | 7d | 82/100 | 36.6% | 1335.19 | ma7 | 11.1% | 403.35 | 1/5 | **low confidence, baseline only** |
| yeola | price | 14d | 78/93 | 40.4% | 1462.21 | ma7 | 10.6% | 383.70 | 1/6 | **low confidence, baseline only** |
| yeola | arrivals | 7d | 82/100 | 101.2% | 3088.82 | ma7 | 40.3% | 1230.28 | 0/5 | **low confidence, baseline only** |
| yeola | arrivals | 14d | 78/93 | 114.0% | 3521.99 | ma7 | 44.7% | 1381.92 | 0/6 | **low confidence, baseline only** |

### Feature Ablation & Ridge Sanity Check (WAPE)

| Mandi | Target | Horizon | Ridge (`base`) | LGBM `base` | LGBM `+weather` | LGBM `+events` | LGBM `+neighbour` | LGBM `all` |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| lasalgaon | arrivals | 7d | 35.5% | 110.4% | 105.9% | 110.4% | 119.8% | 115.1% |
| lasalgaon | arrivals | 14d | 57.6% | 158.5% | 158.5% | 158.5% | 165.6% | 164.3% |
| lasalgaon | price | 7d | 12.0% | 25.6% | 27.6% | 25.6% | 27.5% | 29.4% |
| lasalgaon | price | 14d | 21.2% | 30.9% | 33.0% | 30.9% | 35.8% | 37.9% |
| pimpalgaon | arrivals | 7d | 39.5% | 115.5% | 118.3% | 115.5% | 118.6% | 121.3% |
| pimpalgaon | arrivals | 14d | 54.2% | 124.8% | 128.6% | 124.8% | 125.1% | 129.7% |
| pimpalgaon | price | 7d | 11.7% | 23.5% | 24.2% | 23.5% | 23.8% | 24.6% |
| pimpalgaon | price | 14d | 19.3% | 27.3% | 28.4% | 27.3% | 28.5% | 30.1% |
| pune | arrivals | 7d | 21.5% | 28.6% | 25.8% | 28.6% | 28.0% | 26.1% |
| pune | arrivals | 14d | 24.0% | 35.3% | 35.5% | 35.3% | 34.8% | 35.1% |
| pune | price | 7d | 9.9% | 32.6% | 35.4% | 32.6% | 33.3% | 35.8% |
| pune | price | 14d | 15.3% | 36.3% | 38.0% | 36.3% | 37.7% | 39.2% |
| solapur | arrivals | 7d | 47.3% | 57.5% | 62.4% | 57.5% | 57.7% | 61.4% |
| solapur | arrivals | 14d | 52.5% | 73.0% | 65.6% | 73.0% | 71.2% | 63.5% |
| solapur | price | 7d | 13.8% | 36.1% | 40.2% | 36.1% | 38.2% | 41.4% |
| solapur | price | 14d | 18.6% | 42.1% | 43.0% | 42.1% | 43.9% | 44.1% |
| yeola | arrivals | 7d | 51.9% | 106.7% | 102.9% | 106.7% | 105.0% | 101.2% |
| yeola | arrivals | 14d | 79.3% | 118.4% | 116.5% | 118.4% | 113.5% | 114.0% |
| yeola | price | 7d | 16.4% | 29.7% | 30.5% | 29.7% | 35.4% | 36.6% |
| yeola | price | 14d | 24.0% | 33.3% | 36.0% | 33.3% | 38.6% | 40.4% |

---

## Step 4b: Residual LightGBM, Ridge & Shrunk Baseline (Onion)

### Event Flag Counts (`== 1`) per Mandi
- **lasalgaon** (167 rows): any_event=37, festival=8, fasting=29, policy=0
- **pimpalgaon** (171 rows): any_event=39, festival=8, fasting=31, policy=0
- **pune** (261 rows): any_event=42, festival=11, fasting=31, policy=0
- **solapur** (274 rows): any_event=39, festival=9, fasting=30, policy=0
- **yeola** (129 rows): any_event=29, festival=6, fasting=23, policy=0

### Decision Gate Table (Best Residual ML vs Best Baseline `{naive, ma7, shrunk}`)

| Mandi | Target | Horizon | Train (Avg/Max) | Best ML Candidate | ML WAPE | ML MAE | Best Baseline | Base WAPE | Base MAE | Folds Won | Served `model_name` | Decision |
| :--- | :--- | ---: | ---: | :--- | ---: | ---: | :--- | ---: | ---: | ---: | :--- | :--- |
| lasalgaon | price | 7d | 113/137 | ridge_delta(base) | 9.7% | 384.25 | shrunk | 8.2% | 324.91 | 2/6 | `baseline` | **low confidence, baseline only** |
| lasalgaon | price | 14d | 104/124 | lgbm_delta(all) | 13.1% | 512.52 | shrunk | 9.6% | 374.60 | 1/6 | `baseline` | **low confidence, baseline only** |
| lasalgaon | arrivals | 7d | 113/137 | ridge_arr_log_ratio(base) | 32.4% | 1223.42 | naive | 25.6% | 967.94 | 1/6 | `baseline` | **low confidence, baseline only** |
| lasalgaon | arrivals | 14d | 104/124 | lgbm_arr_log_ratio(base) | 43.0% | 1553.02 | shrunk | 45.5% | 1641.98 | 4/6 | `baseline` | **low confidence, baseline only** |
| pimpalgaon | price | 7d | 119/145 | lgbm_delta(base+neighbour) | 8.8% | 356.85 | naive | 7.4% | 299.00 | 1/7 | `baseline` | **low confidence, baseline only** |
| pimpalgaon | price | 14d | 109/131 | lgbm_delta(base+neighbour) | 13.0% | 524.37 | shrunk | 8.6% | 348.60 | 0/6 | `baseline` | **low confidence, baseline only** |
| pimpalgaon | arrivals | 7d | 119/145 | lgbm_arr_log_ratio(base) | 35.7% | 2722.20 | naive | 32.4% | 2468.53 | 4/7 | `baseline` | **low confidence, baseline only** |
| pimpalgaon | arrivals | 14d | 109/131 | lgbm_arr_log_ratio(all) | 42.1% | 3114.91 | ma7 | 48.4% | 3580.56 | 5/6 | `baseline` | **low confidence, baseline only** |
| pune | price | 7d | 144/212 | lgbm_log_ratio(all) | 7.9% | 154.58 | naive | 7.1% | 140.14 | 2/17 | `baseline` | **Baseline wins** |
| pune | price | 14d | 136/201 | lgbm_delta(base+neighbour) | 13.0% | 262.37 | naive | 11.4% | 230.07 | 5/17 | `baseline` | **Baseline wins** |
| pune | arrivals | 7d | 144/212 | lgbm_arr_log_ratio(base+weather) | 20.7% | 2048.50 | shrunk | 21.5% | 2134.85 | 10/17 | `lgbm_arr_log_ratio` | **lgbm_arr_log_ratio(base+weather) wins** |
| pune | arrivals | 14d | 136/201 | lgbm_arr_log_ratio(all) | 21.1% | 2038.15 | ma7 | 21.6% | 2088.02 | 10/17 | `lgbm_arr_log_ratio` | **lgbm_arr_log_ratio(all) wins** |
| solapur | price | 7d | 151/224 | lgbm_delta(base+neighbour) | 12.0% | 236.39 | naive | 10.8% | 212.96 | 3/17 | `baseline` | **Baseline wins** |
| solapur | price | 14d | 146/223 | lgbm_delta(base+weather) | 16.8% | 342.17 | naive | 15.1% | 307.86 | 5/17 | `baseline` | **Baseline wins** |
| solapur | arrivals | 7d | 151/224 | lgbm_arr_log_ratio(base) | 28.4% | 5550.12 | shrunk | 27.1% | 5305.20 | 9/17 | `baseline` | **Baseline wins** |
| solapur | arrivals | 14d | 146/223 | lgbm_arr_log_ratio(all) | 31.2% | 6075.88 | ma7 | 29.7% | 5781.44 | 5/17 | `baseline` | **Baseline wins** |
| yeola | price | 7d | 82/100 | lgbm_delta(base+weather) | 13.0% | 474.70 | ma7 | 11.1% | 403.35 | 1/5 | `baseline` | **low confidence, baseline only** |
| yeola | price | 14d | 78/93 | lgbm_delta(base) | 14.3% | 519.41 | shrunk | 10.3% | 371.73 | 1/6 | `baseline` | **low confidence, baseline only** |
| yeola | arrivals | 7d | 82/100 | lgbm_arr_log_ratio(base+weather) | 39.8% | 1215.41 | shrunk | 39.4% | 1202.73 | 2/5 | `baseline` | **low confidence, baseline only** |
| yeola | arrivals | 14d | 78/93 | lgbm_arr_log_ratio(base) | 42.6% | 1317.57 | ma7 | 44.7% | 1381.92 | 5/6 | `baseline` | **low confidence, baseline only** |

### Step 4b Residual Ablation (WAPE)

| Mandi | Target | Horizon | Ridge `base` | Ridge `all` | LGBM `base` | LGBM `+weather` | LGBM `+events` | LGBM `+neighbour` | LGBM `all` | LGBM `log_ratio(all)` |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| lasalgaon | arrivals | 7d | 32.4% | 38.3% | 32.6% | 32.4% | 32.6% | 33.0% | 32.7% | — |
| lasalgaon | arrivals | 14d | 56.7% | 64.3% | 43.0% | 44.4% | 43.0% | 45.8% | 45.6% | — |
| lasalgaon | price | 7d | 9.7% | 9.9% | 10.1% | 10.2% | 10.1% | 9.9% | 9.8% | 12.3% |
| lasalgaon | price | 14d | 17.6% | 20.2% | 14.7% | 14.6% | 14.7% | 13.2% | 13.1% | 20.0% |
| pimpalgaon | arrivals | 7d | 42.7% | 47.1% | 35.7% | 35.8% | 35.7% | 36.0% | 36.0% | — |
| pimpalgaon | arrivals | 14d | 52.1% | 58.8% | 42.6% | 42.4% | 42.6% | 42.4% | 42.1% | — |
| pimpalgaon | price | 7d | 9.8% | 10.7% | 8.9% | 9.0% | 8.9% | 8.8% | 8.8% | 12.3% |
| pimpalgaon | price | 14d | 15.2% | 18.5% | 14.3% | 14.2% | 14.3% | 13.0% | 13.3% | 19.9% |
| pune | arrivals | 7d | 22.0% | 69.5% | 22.1% | 20.7% | 22.1% | 21.7% | 20.8% | — |
| pune | arrivals | 14d | 23.7% | 34.1% | 23.2% | 21.4% | 23.2% | 23.1% | 21.1% | — |
| pune | price | 7d | 9.5% | 26.3% | 8.0% | 7.9% | 8.0% | 8.0% | 7.9% | 7.9% |
| pune | price | 14d | 14.4% | 23.7% | 14.3% | 13.5% | 14.3% | 13.0% | 13.2% | 13.4% |
| solapur | arrivals | 7d | 48.0% | 81.0% | 28.4% | 29.0% | 28.4% | 28.8% | 29.5% | — |
| solapur | arrivals | 14d | 47.0% | 59.1% | 33.7% | 32.6% | 33.7% | 33.2% | 31.2% | — |
| solapur | price | 7d | 13.2% | 14.7% | 12.1% | 12.2% | 12.1% | 12.0% | 12.0% | 12.5% |
| solapur | price | 14d | 18.8% | 21.8% | 18.5% | 16.8% | 18.5% | 17.7% | 16.9% | 17.3% |
| yeola | arrivals | 7d | 51.7% | 55.1% | 40.0% | 39.8% | 40.0% | 39.9% | 39.8% | — |
| yeola | arrivals | 14d | 77.9% | 69.4% | 42.6% | 43.9% | 42.6% | 43.9% | 44.3% | — |
| yeola | price | 7d | 14.0% | 13.7% | 13.1% | 13.0% | 13.1% | 13.0% | 13.1% | 15.4% |
| yeola | price | 14d | 21.1% | 24.3% | 14.3% | 14.5% | 14.3% | 14.5% | 14.6% | 22.3% |

---

## Step 7 & Step 5: Final Served Model & Rolling Split-Conformal Coverage (Onion)

- **Gate rule**: Serve ML only if `ml_wape <= best_base_wape * 0.97` (≥ 3% relative lower), `folds_won > n_folds / 2`, and `n_folds >= 10` (with `max_train >= 100`). Otherwise `model_name = "baseline"`.
- **Conformal method**: Rolling split-conformal on relative residuals `|actual - forecast| / forecast` (nominal 80%). Uses only earlier folds; pools across other mandis (same target & horizon, strictly earlier dates) when `< 30` past residuals.

| Mandi | Target | Horizon | Served `model_name` | Implementation | WAPE | MAE | Conformal Test Rows | Measured Coverage (80% target) | Mean Width | Pooled? | Gate Reason |
| :--- | :--- | ---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: | :---: | :--- |
| lasalgaon | arrivals | 7d | `baseline` | naive | 25.6% | 967.94 | 44 | 59.1% | 2887.3 | Yes | Low confidence (6 folds); using naive |
| lasalgaon | arrivals | 14d | `baseline` | shrunk | 45.5% | 1641.98 | 39 | 51.3% | 3505.9 | Yes | Low confidence (6 folds); using shrunk |
| lasalgaon | price | 7d | `baseline` | shrunk | 8.2% | 324.91 | 44 | 81.8% | 1332.9 | Yes | Low confidence (6 folds); using shrunk |
| lasalgaon | price | 14d | `baseline` | shrunk | 9.6% | 374.60 | 39 | 82.1% | 1874.3 | Yes | Low confidence (6 folds); using shrunk |
| pimpalgaon | arrivals | 7d | `baseline` | naive | 32.4% | 2468.53 | 49 | 65.3% | 5733.1 | Yes | Low confidence (7 folds); using naive |
| pimpalgaon | arrivals | 14d | `baseline` | ma7 | 48.4% | 3580.56 | 43 | 44.2% | 7195.1 | Yes | Low confidence (6 folds); using ma7 |
| pimpalgaon | price | 7d | `baseline` | naive | 7.4% | 299.00 | 49 | 79.6% | 1375.9 | Yes | Low confidence (7 folds); using naive |
| pimpalgaon | price | 14d | `baseline` | shrunk | 8.6% | 348.60 | 43 | 81.4% | 1823.3 | Yes | Low confidence (6 folds); using shrunk |
| pune | arrivals | 7d | `lightgbm` | lgbm_arr_log_ratio | 20.7% | 2048.50 | 133 | 86.5% | 7980.7 | Yes | Beat shrunk by 4.0% (10/17 folds) |
| pune | arrivals | 14d | `baseline` | ma7 | 21.6% | 2088.02 | 129 | 79.8% | 6556.8 | Yes | ML did not beat ma7 by >=3% rel; using ma7 |
| pune | price | 7d | `baseline` | naive | 7.1% | 140.14 | 133 | 83.5% | 681.3 | Yes | ML did not beat naive by >=3% rel; using naive |
| pune | price | 14d | `baseline` | naive | 11.4% | 230.07 | 129 | 80.6% | 1039.5 | Yes | ML did not beat naive by >=3% rel; using naive |
| solapur | arrivals | 7d | `baseline` | shrunk | 27.1% | 5305.20 | 151 | 88.1% | 20188.1 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| solapur | arrivals | 14d | `baseline` | ma7 | 29.7% | 5781.44 | 149 | 79.9% | 18446.2 | Yes | ML did not beat ma7 by >=3% rel; using ma7 |
| solapur | price | 7d | `baseline` | naive | 10.8% | 212.96 | 151 | 86.8% | 918.1 | Yes | ML did not beat naive by >=3% rel; using naive |
| solapur | price | 14d | `baseline` | naive | 15.1% | 307.86 | 149 | 90.6% | 1662.2 | Yes | ML did not beat naive by >=3% rel; using naive |
| yeola | arrivals | 7d | `baseline` | shrunk | 39.4% | 1202.73 | 31 | 41.9% | 2183.2 | Yes | Low confidence (5 folds); using shrunk |
| yeola | arrivals | 14d | `baseline` | ma7 | 44.7% | 1381.92 | 24 | 45.8% | 2546.9 | Yes | Low confidence (6 folds); using ma7 |
| yeola | price | 7d | `baseline` | ma7 | 11.1% | 403.35 | 31 | 74.2% | 1361.5 | Yes | Low confidence (5 folds); using ma7 |
| yeola | price | 14d | `baseline` | shrunk | 10.3% | 371.73 | 24 | 95.8% | 1978.9 | Yes | Low confidence (6 folds); using shrunk |
