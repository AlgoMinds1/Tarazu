"""
Idempotent ingestion of AGMARKNET CSVs from backend/data/raw/ into Postgres.
Crop-agnostic: reads Commodity column dynamically; raw CSVs are never modified.
"""
import csv
import statistics
import sys
from collections import defaultdict
from datetime import datetime
from pathlib import Path

from sqlalchemy.dialects.postgresql import insert

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.db import SessionLocal  # noqa: E402
from app.models import Arrival, Mandi, Price  # noqa: E402

RAW_DIR = BACKEND_DIR / "data" / "raw"

# Pilot mandis + Lasalgaon neighbour markets
MANDI_CATALOG = [
    {
        "id": "lasalgaon",
        "name": "Lasalgaon",
        "agmarknet_name": "APMC Lasalgaon",
        "district": "Nashik",
        "state": "Maharashtra",
        "lat": 20.145,
        "lng": 74.228,
        "distance_km": 18.0,
        "is_neighbour_only": False,
        "eligible_crops": ["onion"],
        "transport_per_q": 65.0,
        "commission_pct": 4.0,
        "handling_per_q": 35.0,
        "shrinkage_pct": 1.5,
    },
    {
        "id": "pimpalgaon",
        "name": "Pimpalgaon Baswant",
        "agmarknet_name": "APMC Pimpalgaon Baswant",
        "district": "Nashik",
        "state": "Maharashtra",
        "lat": 20.167,
        "lng": 73.987,
        "distance_km": 32.0,
        "is_neighbour_only": False,
        "eligible_crops": ["onion", "tomato"],
        "transport_per_q": 95.0,
        "commission_pct": 4.0,
        "handling_per_q": 35.0,
        "shrinkage_pct": 1.8,
    },
    {
        "id": "pune",
        "name": "Pune",
        "agmarknet_name": "APMC Pune",
        "district": "Pune",
        "state": "Maharashtra",
        "lat": 18.494,
        "lng": 73.867,
        "distance_km": 185.0,
        "is_neighbour_only": False,
        "eligible_crops": ["onion", "tomato", "potato"],
        "transport_per_q": 240.0,
        "commission_pct": 5.0,
        "handling_per_q": 45.0,
        "shrinkage_pct": 2.5,
    },
    {
        "id": "solapur",
        "name": "Solapur",
        "agmarknet_name": "APMC Solapur",
        "district": "Solapur",
        "state": "Maharashtra",
        "lat": 17.659,
        "lng": 75.906,
        "distance_km": 290.0,
        "is_neighbour_only": False,
        "eligible_crops": ["onion", "tomato", "potato"],
        "transport_per_q": 340.0,
        "commission_pct": 4.5,
        "handling_per_q": 40.0,
        "shrinkage_pct": 3.0,
    },
    {
        "id": "yeola",
        "name": "Yeola",
        "agmarknet_name": "APMC Yeola",
        "district": "Nashik",
        "state": "Maharashtra",
        "lat": 20.042,
        "lng": 74.489,
        "distance_km": 42.0,
        "is_neighbour_only": False,
        "eligible_crops": ["onion"],
        "transport_per_q": 110.0,
        "commission_pct": 4.0,
        "handling_per_q": 35.0,
        "shrinkage_pct": 1.8,
    },
    {
        "id": "nasik",
        "name": "Nashik",
        "agmarknet_name": "APMC Nasik",
        "district": "Nashik",
        "state": "Maharashtra",
        "lat": 19.997,
        "lng": 73.789,
        "distance_km": 55.0,
        "is_neighbour_only": False,
        "eligible_crops": ["tomato", "potato"],
        "transport_per_q": 120.0,
        "commission_pct": 4.5,
        "handling_per_q": 35.0,
        "shrinkage_pct": 2.0,
    },
    {
        "id": "lasalgaon_niphad",
        "name": "Lasalgaon (Niphad)",
        "agmarknet_name": "Lasalgaon(Niphad)",
        "district": "Nashik",
        "state": "Maharashtra",
        "lat": 20.075,
        "lng": 74.106,
        "distance_km": 22.0,
        "is_neighbour_only": True,
        "eligible_crops": [],
        "transport_per_q": 75.0,
        "commission_pct": 4.0,
        "handling_per_q": 35.0,
        "shrinkage_pct": 1.5,
    },
    {
        "id": "lasalgaon_vinchur",
        "name": "Lasalgaon (Vinchur)",
        "agmarknet_name": "Lasalgaon(Vinchur)",
        "district": "Nashik",
        "state": "Maharashtra",
        "lat": 20.111,
        "lng": 74.242,
        "distance_km": 14.0,
        "is_neighbour_only": True,
        "eligible_crops": [],
        "transport_per_q": 60.0,
        "commission_pct": 4.0,
        "handling_per_q": 35.0,
        "shrinkage_pct": 1.5,
    },
]

AGMARKNET_TO_ID = {m["agmarknet_name"]: m["id"] for m in MANDI_CATALOG}


def parse_num(val: str) -> float:
    return float(str(val).strip().replace(",", ""))


def to_quintals(val: float, unit: str) -> float:
    u = unit.strip().lower()
    if "metric tonne" in u or u in ("mt", "tonne", "tonnes"):
        return round(val * 10.0, 4)
    if "quintal" in u:
        return round(val, 4)
    raise ValueError(f"Unsupported arrival unit: {unit}")


def main() -> None:
    db = SessionLocal()
    try:
        # 1. Upsert mandis
        for m in MANDI_CATALOG:
            stmt = insert(Mandi).values(**m).on_conflict_do_update(
                index_elements=["id"],
                set_={k: v for k, v in m.items() if k != "id"},
            )
            db.execute(stmt)
        db.commit()

        # 2. Read all CSVs into grouped records by (mandi_id, crop)
        grouped: dict[tuple[str, str], list[dict]] = defaultdict(list)
        for csv_path in sorted(RAW_DIR.glob("*.csv")):
            with csv_path.open("r", encoding="utf-8-sig", newline="") as f:
                lines = f.readlines()
            reader = csv.DictReader(lines[1:])
            for r in reader:
                clean_market = r["Market"].strip()
                mandi_id = AGMARKNET_TO_ID.get(clean_market)
                if not mandi_id:
                    continue
                crop = r["Commodity"].strip().lower()
                dt = datetime.strptime(r["Arrival Date"].strip(), "%d-%m-%Y").date()
                grouped[(mandi_id, crop)].append(
                    {
                        "mandi_id": mandi_id,
                        "crop": crop,
                        "date": dt,
                        "variety": r["Variety"].strip(),
                        "grade": r["Grade"].strip(),
                        "min_price": parse_num(r["Min Price"]),
                        "max_price": parse_num(r["Max Price"]),
                        "modal_price": parse_num(r["Modal Price"]),
                        "price_unit": r["Price Unit"].strip(),
                        "source_value": parse_num(r["Arrival Quantity"]),
                        "source_unit": r["Arrival Unit"].strip(),
                    }
                )

        # 3. Compute primary variety, lags/flags, and outliers per (mandi_id, crop)
        summary_rows = []
        for (mandi_id, crop), rows in sorted(grouped.items()):
            var_dates: dict[str, set] = defaultdict(set)
            var_counts: dict[str, int] = defaultdict(int)
            for row in rows:
                var_dates[row["variety"]].add(row["date"])
                var_counts[row["variety"]] += 1

            primary_variety = max(
                var_dates.keys(),
                key=lambda v: (len(var_dates[v]), var_counts[v], v),
            )

            # Arrival outlier threshold per (mandi, crop) in quintals
            all_q = [to_quintals(r["source_value"], r["source_unit"]) for r in rows]
            med_q = statistics.median(all_q) if all_q else 0.0
            outlier_thresh_q = max(5000.0, 5.0 * med_q)

            # Sort per (variety, grade, date) for days_since_last_report & price_changed_flag
            by_vg: dict[tuple[str, str], list[dict]] = defaultdict(list)
            for row in rows:
                by_vg[(row["variety"], row["grade"])].append(row)

            price_records = []
            arrival_records = []
            outlier_count = 0

            for (variety, grade), vg_rows in by_vg.items():
                vg_rows.sort(key=lambda x: x["date"])
                is_primary = variety == primary_variety
                prev_dt = None
                prev_modal = None
                for row in vg_rows:
                    days_since = (row["date"] - prev_dt).days if prev_dt is not None else None
                    changed = (row["modal_price"] != prev_modal) if prev_modal is not None else None
                    prev_dt = row["date"]
                    prev_modal = row["modal_price"]

                    arr_q = to_quintals(row["source_value"], row["source_unit"])
                    is_outlier = arr_q > outlier_thresh_q or arr_q > 50000.0
                    if is_outlier:
                        outlier_count += 1

                    price_records.append(
                        {
                            "mandi_id": mandi_id,
                            "crop": crop,
                            "date": row["date"],
                            "variety": variety,
                            "grade": grade,
                            "min_price": row["min_price"],
                            "max_price": row["max_price"],
                            "modal_price": row["modal_price"],
                            "price_unit": row["price_unit"],
                            "is_primary_variety": is_primary,
                            "days_since_last_report": days_since,
                            "price_changed_flag": changed,
                        }
                    )
                    arrival_records.append(
                        {
                            "mandi_id": mandi_id,
                            "crop": crop,
                            "date": row["date"],
                            "variety": variety,
                            "grade": grade,
                            "arrival_quintals": arr_q,
                            "source_value": row["source_value"],
                            "source_unit": row["source_unit"],
                            "is_primary_variety": is_primary,
                            "is_outlier": is_outlier,
                            "days_since_last_report": days_since,
                        }
                    )

            # Batch upsert idempotently (chunks of 500 for fast remote DB ingestion)
            for i in range(0, len(price_records), 500):
                chunk = price_records[i : i + 500]
                stmt = insert(Price).values(chunk)
                stmt = stmt.on_conflict_do_update(
                    constraint="uq_prices_natural",
                    set_={
                        "min_price": stmt.excluded.min_price,
                        "max_price": stmt.excluded.max_price,
                        "modal_price": stmt.excluded.modal_price,
                        "is_primary_variety": stmt.excluded.is_primary_variety,
                        "days_since_last_report": stmt.excluded.days_since_last_report,
                        "price_changed_flag": stmt.excluded.price_changed_flag,
                    },
                )
                db.execute(stmt)

            for i in range(0, len(arrival_records), 500):
                chunk = arrival_records[i : i + 500]
                stmt = insert(Arrival).values(chunk)
                stmt = stmt.on_conflict_do_update(
                    constraint="uq_arrivals_natural",
                    set_={
                        "arrival_quintals": stmt.excluded.arrival_quintals,
                        "source_value": stmt.excluded.source_value,
                        "source_unit": stmt.excluded.source_unit,
                        "is_primary_variety": stmt.excluded.is_primary_variety,
                        "is_outlier": stmt.excluded.is_outlier,
                        "days_since_last_report": stmt.excluded.days_since_last_report,
                    },
                )
                db.execute(stmt)

            db.commit()
            summary_rows.append(
                (mandi_id, crop, len(price_records), primary_variety, len(var_dates[primary_variety]), outlier_count)
            )

        print("Mandi x Crop ingestion complete:")
        for r in summary_rows:
            print(f"  {r[0]:20s} | {r[1]:8s} | rows={r[2]:4d} | primary={r[3]} ({r[4]}d) | outliers={r[5]}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
