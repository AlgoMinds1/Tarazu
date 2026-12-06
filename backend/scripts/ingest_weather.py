"""
Idempotent ingestion of Open-Meteo daily historical weather AND 16-day forecast
at each mandi's coordinates.
"""
import sys
from datetime import date
from pathlib import Path

import httpx
from sqlalchemy.dialects.postgresql import insert

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.db import SessionLocal  # noqa: E402
from app.models import Mandi, Weather  # noqa: E402

HIST_START = "2025-12-06"
HIST_END = "2026-12-05"
ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"


def upsert_daily(db, mandi_id: str, daily: dict, source_label: str) -> int:
    dates = daily.get("time", [])
    tmax = daily.get("temperature_2m_max", [])
    tmin = daily.get("temperature_2m_min", [])
    precip = daily.get("precipitation_sum", [])
    rain = daily.get("rain_sum", [])

    records = [
        {
            "mandi_id": mandi_id,
            "date": date.fromisoformat(d_str),
            "temp_max_c": tmax[i] if i < len(tmax) else None,
            "temp_min_c": tmin[i] if i < len(tmin) else None,
            "precipitation_mm": precip[i] if i < len(precip) else None,
            "rain_mm": rain[i] if i < len(rain) else None,
            "source": source_label,
        }
        for i, d_str in enumerate(dates)
    ]
    if records:
        stmt = insert(Weather).values(records)
        stmt = stmt.on_conflict_do_update(
            constraint="uq_weather_mandi_date",
            set_={
                "temp_max_c": stmt.excluded.temp_max_c,
                "temp_min_c": stmt.excluded.temp_min_c,
                "precipitation_mm": stmt.excluded.precipitation_mm,
                "rain_mm": stmt.excluded.rain_mm,
                "source": stmt.excluded.source,
            },
        )
        db.execute(stmt)
    return len(dates)


def main() -> None:
    db = SessionLocal()
    try:
        mandis = db.query(Mandi).order_by(Mandi.id).all()
        with httpx.Client(timeout=30.0) as client:
            for m in mandis:
                # 1. Historical archive
                r_hist = client.get(
                    ARCHIVE_URL,
                    params={
                        "latitude": m.lat,
                        "longitude": m.lng,
                        "start_date": HIST_START,
                        "end_date": HIST_END,
                        "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,rain_sum",
                        "timezone": "Asia/Kolkata",
                    },
                )
                r_hist.raise_for_status()
                n_hist = upsert_daily(db, m.id, r_hist.json().get("daily", {}), "open-meteo-archive")

                # 2. 16-day forecast
                r_fc = client.get(
                    FORECAST_URL,
                    params={
                        "latitude": m.lat,
                        "longitude": m.lng,
                        "forecast_days": 16,
                        "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,rain_sum",
                        "timezone": "Asia/Kolkata",
                    },
                )
                r_fc.raise_for_status()
                n_fc = upsert_daily(db, m.id, r_fc.json().get("daily", {}), "open-meteo-forecast")

                db.commit()
                print(f"Weather ingested: {m.id:20s} -> history={n_hist}d, forecast={n_fc}d")
    finally:
        db.close()


if __name__ == "__main__":
    main()
