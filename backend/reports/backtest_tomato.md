# Rolling-Origin Baseline Backtest Report (Tomato)

## Data Span & Seasonal-Naive Check
- **nasik** (`Other`): 264 reported days, 2025-12-07 to 2026-12-04 (362d span). Seasonal-naive: Skipped: seasonal-naive requires >= 730 days (2 years); only 362 days exist (2025-12-07 to 2026-12-04).
- **pimpalgaon** (`Other`): 305 reported days, 2025-12-07 to 2026-12-04 (362d span). Seasonal-naive: Skipped: seasonal-naive requires >= 730 days (2 years); only 362 days exist (2025-12-07 to 2026-12-04).
- **pune** (`Local`): 267 reported days, 2025-12-07 to 2026-12-04 (362d span). Seasonal-naive: Skipped: seasonal-naive requires >= 730 days (2 years); only 362 days exist (2025-12-07 to 2026-12-04).
- **solapur** (`Other`): 281 reported days, 2025-12-06 to 2026-12-05 (364d span). Seasonal-naive: Skipped: seasonal-naive requires >= 730 days (2 years); only 364 days exist (2025-12-06 to 2026-12-05).

## Backtest Configuration
- **Split**: Expanding window, chronological (`min_train = 120` calendar days, `step = 14` days, `test = 14` days).
- **Targets**: Exact calendar-day modal price (₹/q) and arrivals (quintals) at `t + 7` and `t + 14`. Missing target dates are skipped (no forward-fill).
- **Seasonal-naive**: Skipped (dataset spans ≤ 365 days; requires ≥ 730 days).

## Results (Baselines Only)

| Mandi | Target | Horizon | Model | Folds | Test Rows | MAE | RMSE | WAPE | MASE | Unchanged Share |
| :--- | :--- | ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| nasik | price | 7d | naive | 17 | 144 | 261.08 | 329.73 | 22.6% | 2.030 | 6.9% |
| nasik | price | 7d | ma7 | 17 | 144 | 261.29 | 336.34 | 22.6% | 2.032 | 6.9% |
| nasik | price | 14d | naive | 17 | 141 | 311.06 | 387.52 | 27.4% | 2.419 | 3.5% |
| nasik | price | 14d | ma7 | 17 | 141 | 314.57 | 386.70 | 27.7% | 2.446 | 3.5% |
| nasik | arrivals | 7d | naive | 17 | 144 | 330.26 | 503.92 | 21.1% | 1.858 | 0.0% |
| nasik | arrivals | 7d | ma7 | 17 | 144 | 306.17 | 446.83 | 19.5% | 1.723 | 0.0% |
| nasik | arrivals | 14d | naive | 17 | 141 | 404.59 | 571.38 | 26.1% | 2.276 | 0.0% |
| nasik | arrivals | 14d | ma7 | 17 | 141 | 406.27 | 551.01 | 26.2% | 2.286 | 0.0% |
| pimpalgaon | price | 7d | naive | 17 | 199 | 481.66 | 611.32 | 29.2% | 2.176 | 4.0% |
| pimpalgaon | price | 7d | ma7 | 17 | 199 | 470.47 | 606.91 | 28.5% | 2.126 | 4.0% |
| pimpalgaon | price | 14d | naive | 17 | 189 | 562.17 | 719.44 | 34.6% | 2.540 | 4.2% |
| pimpalgaon | price | 14d | ma7 | 17 | 189 | 566.31 | 716.32 | 34.8% | 2.559 | 4.2% |
| pimpalgaon | arrivals | 7d | naive | 17 | 199 | 6816.54 | 12677.82 | 31.7% | 4.271 | 0.0% |
| pimpalgaon | arrivals | 7d | ma7 | 17 | 199 | 8971.01 | 14421.11 | 41.8% | 5.621 | 0.0% |
| pimpalgaon | arrivals | 14d | naive | 17 | 189 | 10423.42 | 16594.26 | 46.8% | 6.531 | 0.0% |
| pimpalgaon | arrivals | 14d | ma7 | 17 | 189 | 11839.25 | 17919.22 | 53.1% | 7.418 | 0.0% |
| pune | price | 7d | naive | 17 | 146 | 233.90 | 321.94 | 17.2% | 1.630 | 15.1% |
| pune | price | 7d | ma7 | 17 | 146 | 225.16 | 298.90 | 16.5% | 1.569 | 15.1% |
| pune | price | 14d | naive | 17 | 140 | 250.00 | 342.37 | 18.1% | 1.742 | 14.3% |
| pune | price | 14d | ma7 | 17 | 140 | 243.15 | 335.03 | 17.6% | 1.694 | 14.3% |
| pune | arrivals | 7d | naive | 17 | 146 | 474.16 | 622.16 | 21.1% | 0.789 | 0.0% |
| pune | arrivals | 7d | ma7 | 17 | 146 | 501.45 | 651.36 | 22.3% | 0.835 | 0.0% |
| pune | arrivals | 14d | naive | 17 | 140 | 464.56 | 596.15 | 20.8% | 0.773 | 0.0% |
| pune | arrivals | 14d | ma7 | 17 | 140 | 475.68 | 622.60 | 21.3% | 0.792 | 0.0% |
| solapur | price | 7d | naive | 17 | 172 | 230.81 | 313.92 | 16.7% | 1.701 | 23.3% |
| solapur | price | 7d | ma7 | 17 | 172 | 254.33 | 325.81 | 18.4% | 1.874 | 23.3% |
| solapur | price | 14d | naive | 17 | 168 | 358.33 | 455.65 | 25.6% | 2.640 | 12.5% |
| solapur | price | 14d | ma7 | 17 | 168 | 354.09 | 449.71 | 25.3% | 2.609 | 12.5% |
| solapur | arrivals | 7d | naive | 17 | 172 | 137.26 | 379.25 | 33.9% | 1.626 | 0.6% |
| solapur | arrivals | 7d | ma7 | 17 | 172 | 131.77 | 294.50 | 32.5% | 1.561 | 0.6% |
| solapur | arrivals | 14d | naive | 17 | 168 | 148.98 | 396.03 | 35.7% | 1.765 | 0.6% |
| solapur | arrivals | 14d | ma7 | 17 | 168 | 140.70 | 304.12 | 33.7% | 1.667 | 0.6% |

---

## Step 4b: Residual LightGBM, Ridge & Shrunk Baseline (Tomato)

### Event Flag Counts (`== 1`) per Mandi
- **nasik** (264 rows): any_event=11, festival=11, fasting=0, policy=0
- **pimpalgaon** (305 rows): any_event=16, festival=16, fasting=0, policy=0
- **pune** (267 rows): any_event=12, festival=12, fasting=0, policy=0
- **solapur** (281 rows): any_event=10, festival=10, fasting=0, policy=0

### Decision Gate Table (Best Residual ML vs Best Baseline `{naive, ma7, shrunk}`)

| Mandi | Target | Horizon | Train (Avg/Max) | Best ML Candidate | ML WAPE | ML MAE | Best Baseline | Base WAPE | Base MAE | Folds Won | Served `model_name` | Decision |
| :--- | :--- | ---: | ---: | :--- | ---: | ---: | :--- | ---: | ---: | ---: | :--- | :--- |
| nasik | price | 7d | 138/205 | lgbm_delta(base) | 23.0% | 265.98 | shrunk | 21.8% | 252.00 | 4/17 | `baseline` | **Baseline wins** |
| nasik | price | 14d | 132/199 | lgbm_delta(base+weather) | 30.0% | 340.59 | shrunk | 27.0% | 306.38 | 4/17 | `baseline` | **Baseline wins** |
| nasik | arrivals | 7d | 138/205 | lgbm_arr_log_ratio(base) | 20.5% | 321.60 | shrunk | 19.3% | 302.97 | 8/17 | `baseline` | **Baseline wins** |
| nasik | arrivals | 14d | 132/199 | ridge_arr_log_ratio(base) | 29.4% | 455.72 | shrunk | 25.6% | 397.30 | 6/17 | `baseline` | **Baseline wins** |
| pimpalgaon | price | 7d | 163/261 | lgbm_delta(base+weather) | 30.1% | 497.56 | shrunk | 27.5% | 454.63 | 4/17 | `baseline` | **Baseline wins** |
| pimpalgaon | price | 14d | 154/249 | lgbm_delta(base+weather) | 34.9% | 566.69 | shrunk | 33.8% | 548.89 | 7/17 | `baseline` | **Baseline wins** |
| pimpalgaon | arrivals | 7d | 163/261 | ridge_arr_log_ratio(base) | 42.1% | 9046.15 | naive | 31.7% | 6816.54 | 7/17 | `baseline` | **Baseline wins** |
| pimpalgaon | arrivals | 14d | 154/249 | lgbm_arr_log_ratio(base) | 64.5% | 14382.32 | naive | 46.8% | 10423.42 | 6/17 | `baseline` | **Baseline wins** |
| pune | price | 7d | 152/222 | lgbm_delta(base+weather) | 17.6% | 240.37 | shrunk | 16.1% | 219.16 | 5/17 | `baseline` | **Baseline wins** |
| pune | price | 14d | 144/210 | lgbm_log_ratio(all) | 20.7% | 286.46 | shrunk | 17.3% | 239.51 | 5/17 | `baseline` | **Baseline wins** |
| pune | arrivals | 7d | 152/222 | ridge_arr_log_ratio(base) | 16.9% | 378.93 | shrunk | 19.6% | 441.39 | 13/17 | `ridge_arr_log_ratio` | **ridge_arr_log_ratio(base) wins** |
| pune | arrivals | 14d | 144/210 | ridge_arr_log_ratio(base) | 17.3% | 387.11 | shrunk | 19.1% | 426.06 | 12/17 | `ridge_arr_log_ratio` | **ridge_arr_log_ratio(base) wins** |
| solapur | price | 7d | 154/235 | lgbm_delta(base) | 18.3% | 252.64 | naive | 16.7% | 230.81 | 1/17 | `baseline` | **Baseline wins** |
| solapur | price | 14d | 147/229 | lgbm_delta(base+weather) | 29.0% | 405.15 | shrunk | 25.2% | 351.88 | 4/17 | `baseline` | **Baseline wins** |
| solapur | arrivals | 7d | 154/235 | lgbm_arr_log_ratio(base+weather) | 32.2% | 130.66 | shrunk | 31.0% | 125.60 | 7/17 | `baseline` | **Baseline wins** |
| solapur | arrivals | 14d | 147/229 | lgbm_arr_log_ratio(base+weather) | 33.2% | 138.41 | shrunk | 32.9% | 137.26 | 8/17 | `baseline` | **Baseline wins** |

### Step 4b Residual Ablation (WAPE)

| Mandi | Target | Horizon | Ridge `base` | Ridge `all` | LGBM `base` | LGBM `+weather` | LGBM `+events` | LGBM `+neighbour` | LGBM `all` | LGBM `log_ratio(all)` |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| nasik | arrivals | 7d | 21.4% | 29.7% | 20.5% | 20.9% | 20.5% | 20.5% | 20.9% | — |
| nasik | arrivals | 14d | 29.4% | 35.0% | 30.2% | 31.6% | 30.2% | 30.2% | 31.6% | — |
| nasik | price | 7d | 27.4% | 38.1% | 23.0% | 23.3% | 23.0% | 23.0% | 23.3% | 23.3% |
| nasik | price | 14d | 37.8% | 70.9% | 30.0% | 30.0% | 30.0% | 30.0% | 30.0% | 30.8% |
| pimpalgaon | arrivals | 7d | 42.1% | 55.8% | 46.6% | 44.1% | 46.6% | 46.6% | 44.1% | — |
| pimpalgaon | arrivals | 14d | 79.7% | 105.7% | 64.5% | 67.8% | 64.5% | 64.5% | 67.8% | — |
| pimpalgaon | price | 7d | 33.9% | 52.0% | 32.2% | 30.1% | 32.2% | 32.2% | 30.1% | 30.8% |
| pimpalgaon | price | 14d | 41.2% | 79.6% | 35.2% | 34.9% | 35.2% | 35.2% | 34.9% | 37.1% |
| pune | arrivals | 7d | 16.9% | 44.4% | 19.2% | 19.3% | 19.2% | 19.2% | 19.3% | — |
| pune | arrivals | 14d | 17.3% | 19.9% | 17.8% | 17.9% | 17.8% | 17.8% | 17.9% | — |
| pune | price | 7d | 19.7% | 25.9% | 18.0% | 17.6% | 18.0% | 18.0% | 17.6% | 17.7% |
| pune | price | 14d | 24.0% | 34.4% | 20.8% | 21.3% | 20.8% | 20.8% | 21.3% | 20.7% |
| solapur | arrivals | 7d | 34.6% | 50.6% | 32.5% | 32.2% | 32.5% | 32.5% | 32.2% | — |
| solapur | arrivals | 14d | 37.0% | 61.5% | 34.1% | 33.2% | 34.1% | 34.1% | 33.2% | — |
| solapur | price | 7d | 21.0% | 19.4% | 18.3% | 19.1% | 18.3% | 18.3% | 19.1% | 19.5% |
| solapur | price | 14d | 31.7% | 36.6% | 29.7% | 29.0% | 29.7% | 29.7% | 29.0% | 29.2% |

---

## Step 7 & Step 5: Final Served Model & Rolling Split-Conformal Coverage (Tomato)

- **Gate rule**: Serve ML only if `ml_wape <= best_base_wape * 0.97` (≥ 3% relative lower), `folds_won > n_folds / 2`, and `n_folds >= 10` (with `max_train >= 100`). Otherwise `model_name = "baseline"`.
- **Conformal method**: Rolling split-conformal on relative residuals `|actual - forecast| / forecast` (nominal 80%). Uses only earlier folds; pools across other mandis (same target & horizon, strictly earlier dates) when `< 30` past residuals.

| Mandi | Target | Horizon | Served `model_name` | Implementation | WAPE | MAE | Conformal Test Rows | Measured Coverage (80% target) | Mean Width | Pooled? | Gate Reason |
| :--- | :--- | ---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: | :---: | :--- |
| nasik | arrivals | 7d | `baseline` | shrunk | 19.3% | 302.97 | 136 | 77.2% | 986.7 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| nasik | arrivals | 14d | `baseline` | shrunk | 25.6% | 397.30 | 132 | 71.2% | 1235.1 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| nasik | price | 7d | `baseline` | shrunk | 21.8% | 252.00 | 136 | 80.9% | 943.1 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| nasik | price | 14d | `baseline` | shrunk | 27.0% | 306.38 | 132 | 79.5% | 1034.9 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| pimpalgaon | arrivals | 7d | `baseline` | naive | 31.7% | 6816.54 | 187 | 80.7% | 49792.5 | Yes | ML did not beat naive by >=3% rel; using naive |
| pimpalgaon | arrivals | 14d | `baseline` | naive | 46.8% | 10423.42 | 178 | 77.5% | 84840.0 | Yes | ML did not beat naive by >=3% rel; using naive |
| pimpalgaon | price | 7d | `baseline` | shrunk | 27.5% | 454.63 | 187 | 84.5% | 1729.0 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| pimpalgaon | price | 14d | `baseline` | shrunk | 33.8% | 548.89 | 178 | 82.6% | 2066.2 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| pune | arrivals | 7d | `ridge_arr_log_ratio` | ridge_arr_log_ratio | 16.9% | 378.93 | 136 | 81.6% | 1397.7 | Yes | Beat shrunk by 14.2% (13/17 folds) |
| pune | arrivals | 14d | `ridge_arr_log_ratio` | ridge_arr_log_ratio | 17.3% | 387.11 | 131 | 80.2% | 1411.5 | Yes | Beat shrunk by 9.1% (12/17 folds) |
| pune | price | 7d | `baseline` | shrunk | 16.1% | 219.16 | 136 | 78.7% | 863.3 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| pune | price | 14d | `baseline` | shrunk | 17.3% | 239.51 | 131 | 82.4% | 1066.4 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| solapur | arrivals | 7d | `baseline` | shrunk | 31.0% | 125.60 | 162 | 81.5% | 375.9 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| solapur | arrivals | 14d | `baseline` | shrunk | 32.9% | 137.26 | 158 | 82.9% | 417.4 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
| solapur | price | 7d | `baseline` | naive | 16.7% | 230.81 | 162 | 85.2% | 1129.5 | Yes | ML did not beat naive by >=3% rel; using naive |
| solapur | price | 14d | `baseline` | shrunk | 25.2% | 351.88 | 158 | 88.0% | 1750.2 | Yes | ML did not beat shrunk by >=3% rel; using shrunk |
