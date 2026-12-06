# Rolling-Origin Baseline Backtest Report (Potato)

## Data Span & Seasonal-Naive Check
- **nasik** (`Other`): 272 reported days, 2025-12-06 to 2026-12-05 (364d span). Seasonal-naive: Skipped: seasonal-naive requires >= 730 days (2 years); only 364 days exist (2025-12-06 to 2026-12-05).
- **pune** (`Local`): 260 reported days, 2025-12-07 to 2026-12-04 (362d span). Seasonal-naive: Skipped: seasonal-naive requires >= 730 days (2 years); only 362 days exist (2025-12-07 to 2026-12-04).
- **solapur** (`Local`): 280 reported days, 2025-12-06 to 2026-12-05 (364d span). Seasonal-naive: Skipped: seasonal-naive requires >= 730 days (2 years); only 364 days exist (2025-12-06 to 2026-12-05).

## Backtest Configuration
- **Split**: Expanding window, chronological (`min_train = 120` calendar days, `step = 14` days, `test = 14` days).
- **Targets**: Exact calendar-day modal price (₹/q) and arrivals (quintals) at `t + 7` and `t + 14`. Missing target dates are skipped (no forward-fill).
- **Seasonal-naive**: Skipped (dataset spans ≤ 365 days; requires ≥ 730 days).

## Results (Baselines Only)

| Mandi | Target | Horizon | Model | Folds | Test Rows | MAE | RMSE | WAPE | MASE | Unchanged Share |
| :--- | :--- | ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| nasik | price | 7d | naive | 16 | 154 | 79.16 | 115.24 | 8.5% | 1.372 | 24.7% |
| nasik | price | 7d | ma7 | 16 | 154 | 73.42 | 103.07 | 7.9% | 1.272 | 24.7% |
| nasik | price | 14d | naive | 17 | 149 | 84.83 | 117.89 | 9.1% | 1.466 | 23.5% |
| nasik | price | 14d | ma7 | 17 | 149 | 82.29 | 111.18 | 8.9% | 1.422 | 23.5% |
| nasik | arrivals | 7d | naive | 16 | 154 | 338.79 | 441.26 | 21.1% | 0.820 | 0.0% |
| nasik | arrivals | 7d | ma7 | 16 | 154 | 312.24 | 390.76 | 19.4% | 0.756 | 0.0% |
| nasik | arrivals | 14d | naive | 17 | 149 | 325.83 | 426.61 | 20.5% | 0.792 | 0.0% |
| nasik | arrivals | 14d | ma7 | 17 | 149 | 282.62 | 359.54 | 17.8% | 0.687 | 0.0% |
| pune | price | 7d | naive | 17 | 142 | 85.92 | 132.75 | 7.2% | 1.993 | 28.2% |
| pune | price | 7d | ma7 | 17 | 142 | 90.61 | 126.44 | 7.6% | 2.102 | 28.2% |
| pune | price | 14d | naive | 17 | 138 | 104.17 | 140.89 | 8.6% | 2.417 | 16.7% |
| pune | price | 14d | ma7 | 17 | 138 | 95.77 | 126.73 | 8.0% | 2.222 | 16.7% |
| pune | arrivals | 7d | naive | 17 | 142 | 1613.93 | 1943.80 | 24.6% | 0.839 | 0.0% |
| pune | arrivals | 7d | ma7 | 17 | 142 | 1562.35 | 1902.43 | 23.8% | 0.812 | 0.0% |
| pune | arrivals | 14d | naive | 17 | 138 | 1665.87 | 2038.58 | 25.0% | 0.866 | 0.0% |
| pune | arrivals | 14d | ma7 | 17 | 138 | 1562.25 | 1923.76 | 23.4% | 0.812 | 0.0% |
| solapur | price | 7d | naive | 17 | 171 | 50.88 | 80.57 | 4.9% | 0.810 | 55.0% |
| solapur | price | 7d | ma7 | 17 | 171 | 44.90 | 61.57 | 4.4% | 0.715 | 55.0% |
| solapur | price | 14d | naive | 17 | 168 | 54.17 | 86.26 | 5.2% | 0.862 | 55.4% |
| solapur | price | 14d | ma7 | 17 | 168 | 50.18 | 68.31 | 4.9% | 0.799 | 55.4% |
| solapur | arrivals | 7d | naive | 17 | 171 | 524.09 | 817.08 | 59.0% | 1.176 | 0.0% |
| solapur | arrivals | 7d | ma7 | 17 | 171 | 425.70 | 614.42 | 47.9% | 0.955 | 0.0% |
| solapur | arrivals | 14d | naive | 17 | 168 | 484.80 | 749.92 | 54.4% | 1.088 | 0.0% |
| solapur | arrivals | 14d | ma7 | 17 | 168 | 406.77 | 610.76 | 45.7% | 0.913 | 0.0% |

---

## Step 4b: Residual LightGBM, Ridge & Shrunk Baseline (Potato)

### Event Flag Counts (`== 1`) per Mandi
- **nasik** (272 rows): any_event=17, festival=9, fasting=8, policy=0
- **pune** (260 rows): any_event=19, festival=11, fasting=8, policy=0
- **solapur** (280 rows): any_event=17, festival=10, fasting=7, policy=0

### Decision Gate Table (Best Residual ML vs Best Baseline `{naive, ma7, shrunk}`)

| Mandi | Target | Horizon | Train (Avg/Max) | Best ML Candidate | ML WAPE | ML MAE | Best Baseline | Base WAPE | Base MAE | Folds Won | Served `model_name` | Decision |
| :--- | :--- | ---: | ---: | :--- | ---: | ---: | :--- | ---: | ---: | ---: | :--- | :--- |
| nasik | price | 7d | 143/217 | lgbm_delta(base) | 8.6% | 80.12 | ma7 | 7.9% | 73.42 | 3/16 | `baseline` | **Baseline wins** |
| nasik | price | 14d | 142/213 | lgbm_log_ratio(all) | 10.7% | 99.05 | shrunk | 8.9% | 82.19 | 4/17 | `baseline` | **Baseline wins** |
| nasik | arrivals | 7d | 143/217 | lgbm_arr_log_ratio(base+weather) | 19.7% | 316.10 | shrunk | 18.8% | 302.42 | 6/16 | `baseline` | **Baseline wins** |
| nasik | arrivals | 14d | 142/213 | lgbm_arr_log_ratio(base) | 17.5% | 278.95 | shrunk | 17.6% | 279.89 | 9/17 | `lgbm_arr_log_ratio` | **lgbm_arr_log_ratio(base) wins** |
| pune | price | 7d | 142/210 | lgbm_log_ratio(all) | 8.2% | 97.30 | naive | 7.2% | 85.92 | 4/17 | `baseline` | **Baseline wins** |
| pune | price | 14d | 134/199 | lgbm_log_ratio(all) | 10.2% | 122.99 | ma7 | 8.0% | 95.77 | 5/17 | `baseline` | **Baseline wins** |
| pune | arrivals | 7d | 142/210 | lgbm_arr_log_ratio(base+weather) | 21.3% | 1394.02 | shrunk | 21.9% | 1435.76 | 10/17 | `lgbm_arr_log_ratio` | **lgbm_arr_log_ratio(base+weather) wins** |
| pune | arrivals | 14d | 134/199 | ridge_arr_log_ratio(base) | 18.6% | 1239.35 | shrunk | 21.7% | 1447.07 | 13/17 | `ridge_arr_log_ratio` | **ridge_arr_log_ratio(base) wins** |
| solapur | price | 7d | 152/233 | ridge_delta(base) | 5.0% | 51.93 | ma7 | 4.4% | 44.90 | 6/17 | `baseline` | **Baseline wins** |
| solapur | price | 14d | 146/226 | ridge_delta(base) | 5.7% | 58.70 | ma7 | 4.9% | 50.18 | 6/17 | `baseline` | **Baseline wins** |
| solapur | arrivals | 7d | 152/233 | ridge_arr_log_ratio(base) | 41.9% | 371.90 | ma7 | 47.9% | 425.70 | 16/17 | `ridge_arr_log_ratio` | **ridge_arr_log_ratio(base) wins** |
| solapur | arrivals | 14d | 146/226 | lgbm_arr_log_ratio(base) | 43.4% | 386.86 | ma7 | 45.7% | 406.77 | 10/17 | `lgbm_arr_log_ratio` | **lgbm_arr_log_ratio(base) wins** |

### Step 4b Residual Ablation (WAPE)

| Mandi | Target | Horizon | Ridge `base` | Ridge `all` | LGBM `base` | LGBM `+weather` | LGBM `+events` | LGBM `+neighbour` | LGBM `all` | LGBM `log_ratio(all)` |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| nasik | arrivals | 7d | 21.3% | 25.8% | 19.8% | 19.7% | 19.8% | 19.8% | 19.7% | — |
| nasik | arrivals | 14d | 19.2% | 31.4% | 17.5% | 17.8% | 17.5% | 17.5% | 17.8% | — |
| nasik | price | 7d | 8.8% | 16.8% | 8.6% | 8.7% | 8.6% | 8.6% | 8.7% | 8.7% |
| nasik | price | 14d | 11.8% | 21.3% | 11.3% | 11.2% | 11.3% | 11.3% | 11.2% | 10.7% |
| pune | arrivals | 7d | 21.3% | 33.8% | 21.3% | 21.3% | 21.3% | 21.3% | 21.3% | — |
| pune | arrivals | 14d | 18.6% | 28.0% | 20.7% | 20.8% | 20.7% | 20.7% | 20.8% | — |
| pune | price | 7d | 8.4% | 13.1% | 8.4% | 8.6% | 8.4% | 8.4% | 8.6% | 8.2% |
| pune | price | 14d | 11.8% | 21.8% | 10.7% | 10.6% | 10.7% | 10.7% | 10.6% | 10.2% |
| solapur | arrivals | 7d | 41.9% | 59.5% | 43.3% | 43.0% | 43.3% | 43.3% | 43.0% | — |
| solapur | arrivals | 14d | 43.9% | 62.5% | 43.4% | 43.7% | 43.4% | 43.4% | 43.7% | — |
| solapur | price | 7d | 5.0% | 5.8% | 5.9% | 5.6% | 5.9% | 5.9% | 5.6% | 5.6% |
| solapur | price | 14d | 5.7% | 7.0% | 6.8% | 6.4% | 6.8% | 6.8% | 6.4% | 6.4% |

---

## Step 7 & Step 5: Final Served Model & Rolling Split-Conformal Coverage (Potato)

- **Gate rule**: Serve ML only if `ml_wape <= best_base_wape * 0.97` (≥ 3% relative lower), `folds_won > n_folds / 2`, and `n_folds >= 10` (with `max_train >= 100`). Otherwise `model_name = "baseline"`.
- **Conformal method**: Rolling split-conformal on relative residuals `|actual - forecast| / forecast` (nominal 80%). Uses only earlier folds; pools across other mandis (same target & horizon, strictly earlier dates) when `< 30` past residuals.

| Mandi | Target | Horizon | Served `model_name` | Implementation | WAPE | MAE | Conformal Test Rows | Measured Coverage (80% target) | Mean Width | Pooled? | Gate Reason |
| :--- | :--- | ---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: | :---: | :--- |
| nasik | arrivals | 7d | `baseline` | shrunk | 18.8% | 302.42 | 145 | 90.3% | 1155.4 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| nasik | arrivals | 14d | `baseline` | shrunk | 17.6% | 279.89 | 140 | 85.7% | 1158.4 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| nasik | price | 7d | `baseline` | ma7 | 7.9% | 73.42 | 145 | 75.2% | 209.6 | Yes | ML did not beat ma7 by >=3% rel; using ma7 |
| nasik | price | 14d | `baseline` | shrunk | 8.9% | 82.19 | 140 | 77.9% | 253.8 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| pune | arrivals | 7d | `baseline` | shrunk | 21.9% | 1435.76 | 133 | 85.7% | 4901.7 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| pune | arrivals | 14d | `ridge_arr_log_ratio` | ridge_arr_log_ratio | 18.6% | 1239.35 | 129 | 86.0% | 5471.4 | Yes | Beat shrunk by 14.4% (13/17 folds) |
| pune | price | 7d | `baseline` | naive | 7.2% | 85.92 | 133 | 73.7% | 238.1 | Yes | ML did not beat naive by >=3% rel; using naive |
| pune | price | 14d | `baseline` | ma7 | 8.0% | 95.77 | 129 | 76.7% | 337.0 | Yes | ML did not beat ma7 by >=3% rel; using ma7 |
| solapur | arrivals | 7d | `ridge_arr_log_ratio` | ridge_arr_log_ratio | 41.9% | 371.90 | 161 | 78.3% | 997.4 | Yes | Beat ma7 by 12.6% (16/17 folds) |
| solapur | arrivals | 14d | `lightgbm` | lgbm_arr_log_ratio | 43.4% | 386.86 | 158 | 85.4% | 1225.3 | Yes | Beat ma7 by 4.9% (10/17 folds) |
| solapur | price | 7d | `baseline` | ma7 | 4.4% | 44.90 | 161 | 87.6% | 185.1 | Yes | ML did not beat ma7 by >=3% rel; using ma7 |
| solapur | price | 14d | `baseline` | ma7 | 4.9% | 50.18 | 158 | 90.5% | 222.5 | Yes | ML did not beat ma7 by >=3% rel; using ma7 |
