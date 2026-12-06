# MandiMind Phase 3 — Data & Ingestion Notes

## 1. Pilot Scope (Eligible Mandi × Crop)
- **Onion**: `lasalgaon` (`APMC Lasalgaon`), `pimpalgaon` (`APMC Pimpalgaon Baswant`), `pune` (`APMC Pune`), `solapur` (`APMC Solapur`), `yeola` (`APMC Yeola`).
  - Neighbour-only markets (stored for features, `eligible=false` in API): `lasalgaon_niphad` (`Lasalgaon(Niphad)`), `lasalgaon_vinchur` (`Lasalgaon(Vinchur)`).
- **Tomato**: `pune`, `solapur`, `nasik` (`APMC Nasik`), `pimpalgaon`.
- **Potato**: `pune`, `solapur`, `nasik`.
- Any other `(mandi, crop)` returns `eligible=false` with `null` prices/forecasts/verdicts.

## 2. Ingested Row Counts & Date Ranges
- **Table totals**: `mandis`: 8 | `prices`: 4,368 | `arrivals`: 4,368 | `weather`: 3,048 (365d archive + 16d forecast × 8 mandis) | `events`: 9.
- **Idempotency**: Re-running all 3 ingestion scripts produced identical counts (`4,368` prices/arrivals, `3,048` weather, `9` events).

| Mandi ID | Crop | Rows | Date Range | Primary Variety (Days) | Outliers Flagged |
| :--- | :--- | ---: | :---: | :--- | ---: |
| `lasalgaon` | onion | 333 | 2025-12-06 .. 2026-12-05 | Unhali (167) | 0 |
| `lasalgaon_niphad` | onion | 314 | 2025-12-06 .. 2026-12-05 | Unhali (166) | 0 |
| `lasalgaon_vinchur` | onion | 347 | 2025-12-06 .. 2026-12-05 | Unhali (170) | 0 |
| `nasik` | onion | 288 | 2025-12-06 .. 2026-12-05 | Unhali (155) | 0 |
| `pimpalgaon` | onion | 371 | 2025-12-06 .. 2026-12-05 | Unhali (171) | 0 |
| `pune` | onion | 261 | 2025-12-07 .. 2026-12-04 | Local (261) | 0 |
| `solapur` | onion | 274 | 2025-12-08 .. 2026-12-05 | Red (274) | 24 |
| `yeola` | onion | 251 | 2025-12-06 .. 2026-12-05 | Unhali (129) | 0 |
| `nasik` | potato | 272 | 2025-12-06 .. 2026-12-05 | Other (272) | 0 |
| `pune` | potato | 260 | 2025-12-07 .. 2026-12-04 | Local (260) | 0 |
| `solapur` | potato | 280 | 2025-12-06 .. 2026-12-05 | Local (280) | 0 |
| `nasik` | tomato | 264 | 2025-12-07 .. 2026-12-04 | Other (264) | 0 |
| `pimpalgaon` | tomato | 305 | 2025-12-07 .. 2026-12-04 | Other (305) | 102 |
| `pune` | tomato | 267 | 2025-12-07 .. 2026-12-04 | Local (267) | 0 |
| `solapur` | tomato | 281 | 2025-12-06 .. 2026-12-05 | Other (281) | 0 |

## 3. Arrival Outliers Flagged (Not Deleted)
Rule: `arrival_quintals > max(5000 q, 5 * median_q)` (equivalent to `> max(500 MT, 5 * median MT)`).
- **`solapur` (onion)**: **24 rows** flagged (Jan–Mar peak arrivals, max `94,044 q` / `9,404.4 MT` on `2026-03-14`).
- **`pimpalgaon` (tomato)**: **102 rows** flagged (peak season arrivals, max `96,322 q` / `9,632.2 MT`).

## 4. Mandi Coordinates Used
- `lasalgaon`: `(20.145, 74.228)`
- `pimpalgaon`: `(20.167, 73.987)`
- `pune`: `(18.494, 73.867)`
- `solapur`: `(17.659, 75.906)`
- `yeola`: `(20.042, 74.489)`
- `nasik`: `(19.997, 73.789)`
- `lasalgaon_niphad`: `(20.075, 74.106)`
- `lasalgaon_vinchur`: `(20.111, 74.242)`

## 5. Events & Items Needing Manual Check
- **Ingested (with verified sources)**:
  - Onion export ban (`2023-12-08` to `2024-05-03`), 40% duty + MEP (`2024-05-04`), 20% duty / MEP removed (`2024-09-13`), duty reduced to Nil (`2025-04-01`, Notification No. 19/2025-Customs).
  - Maharashtra 2026 calendar: Gudi Padwa (`2026-03-19`), Amanta Shravan (`2026-08-13` to `2026-09-11`), Ganeshotsav (`2026-09-14` to `2026-09-25`), Shardiya Navratri & Dussehra (`2026-10-11` to `2026-10-20`), Diwali (`2026-11-08` to `2026-11-11`).
- **Needs manual check**:
  - **Wedding season** (Margashirsha / Vivah Muhurat dates): omitted from `events` because there is no single official government date range; varies by panchang muhurat dates.

## 6. Known Gaps
- Phase 4 ML forecasts, CQR intervals, SHAP explanations, and `/api/v1/bhav-check` verdicts are not yet trained (`bhav-check` returns `status: "unavailable until models are ready"`).
- `yeola` onion primary variety (`Unhali`) last reported on `2026-11-30` (30 Nov 2026); `pune` onion last reported on `2026-12-04`.
- Missing reporting days are preserved as gaps (`days_since_last_report`), never forward-filled.


---

## Phase 4 — Models, Conformal Coverage & Bhav Check Notes

### 1. What Beat the Baseline vs What Did Not (Onion Pilot)
- **Beat baseline (≥3% rel WAPE reduction, >50% folds, ≥10 folds)**:
  - `pune` arrivals 7d: `lgbm_arr_log_ratio(base+weather)` = `20.7%` WAPE vs `shrunk` `21.5%` (won `10/17` folds) → `model_name = "lightgbm"`.
- **Did not beat baseline (or low confidence `<10` folds)**:
  - All 10 Onion price targets (`lasalgaon`, `pimpalgaon`, `pune`, `solapur`, `yeola` at 7d & 14d) and 9/10 arrival targets serve `model_name = "baseline"` (`naive`, `ma7`, or `shrunk`).
  - `pune` arrivals 14d (`21.1%` vs `ma7` `21.6%`, `2.3%` rel) fell short of the 3% threshold and serves `baseline` (`ma7`).

### 2. Measured Conformal Interval Coverage (Nominal 80%)
- **Prices**: `74.2%–95.8%` measured coverage across all 5 Onion mandis (`pune`: `83.5%` 7d / `80.6%` 14d; `solapur`: `86.8%` / `90.6%`; `lasalgaon`: `81.8%` / `82.1%`).
- **Arrivals**: `79.8%–88.1%` on `pune` and `solapur`; poor coverage (`41.9%–65.3%`) on `lasalgaon`, `pimpalgaon`, and `yeola` due to `< 30` own residuals and seasonal arrival spikes.

### 3. Bhav Check Thresholds (Starting Values, Checked Against Backtest)
- **Green**: `offer >= 95%` of `fair_take_home` (starting value; within 1× 7d Onion price WAPE of `7.1%–11.1%`).
- **Amber**: `85% <= offer < 95%` of `fair_take_home` (starting value; ~1–2× 7d WAPE, negotiate).
- **Red**: `offer < 85%` of `fair_take_home` (starting value).
- **Grey**: stale data (`>7` days), not eligible, `reliability == "low"`, or `width / median >= 0.50` (Tomato lands here due to wide seasonal intervals).
- **Quality multipliers**: `good = 1.05`, `average = 1.00`, `poor = 0.90` (note: AGMARKNET modal price ignores grade).
- **Implausible offers** (`< 40%` or `> 250%` of today's modal price): returns `needs_confirmation = true` instead of a verdict.

### 4. Known Gaps
- Tomato and Potato models/nightly precompute are not yet run (pilot scope is Onion first).
- Only ~1 year of history (`208–362` days), so `seasonal_naive` is skipped and Nashik `Unhali` mandis (`lasalgaon`, `pimpalgaon`, `yeola`) have `<10` backtest folds (`Low Confidence` → `grey` in Bhav Check).
- Trust Ledger (`/api/v1/trust-ledger`) is not yet populated from `forecast_log` (Phase 5).


### 5. Tomato & Potato Expansion (Phase 4 Complete)
- **Tomato** ([backtest_tomato.md](reports/backtest_tomato.md)):
  - **ML wins**: `pune` arrivals 7d (`ridge_arr_log_ratio`: `16.9%` vs `19.7%` shrunk, `13/17` folds) and `pune` arrivals 14d (`ridge_arr_log_ratio`: `17.3%` vs `19.0%` shrunk, `12/17` folds).
  - **Baseline**: All 8 Tomato price targets (`16.1%–33.8%` WAPE) and `nasik`/`pimpalgaon`/`solapur` arrivals serve `baseline`.
  - **Conformal coverage**: `71.2%–88.0%` across all 16 pairs.
- **Potato** ([backtest_potato.md](reports/backtest_potato.md)):
  - **ML wins**: `pune` arrivals 14d (`ridge_arr_log_ratio`: `18.6%` vs `21.7%` shrunk, `13/17` folds), `solapur` arrivals 7d (`ridge_arr_log_ratio`: `41.9%` vs `47.9%` ma7, `16/17` folds), `solapur` arrivals 14d (`lightgbm`: `43.4%` vs `45.6%` ma7, `10/17` folds).
  - **Baseline**: All 6 Potato price targets (`4.4%–8.9%` WAPE) and `nasik`/`pune` 7d arrivals serve `baseline`.
  - **Conformal coverage**: `73.7%–90.5%` across all 12 pairs.
- **Nightly Precompute**: `forecasts=24` and `forecast_log=24` (`10` Onion + `8` Tomato + `6` Potato), idempotent across repeated runs.
