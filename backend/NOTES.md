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
