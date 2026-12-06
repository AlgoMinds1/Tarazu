"""
Idempotent ingestion of verified Maharashtra festival/fasting/policy events
with source URLs. Unverified date ranges (e.g., wedding season) are omitted
and listed under 'needs manual check' in NOTES.md.
"""
import sys
from datetime import date
from pathlib import Path

from sqlalchemy.dialects.postgresql import insert

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.db import SessionLocal  # noqa: E402
from app.models import Event  # noqa: E402

MAHARASHTRA_EVENTS = [
    {
        "date": date(2023, 12, 8),
        "end_date": date(2024, 5, 3),
        "title": "Onion Export Prohibition (DGFT Ban)",
        "category": "Policy",
        "crops_affected": ["onion"],
        "note": "Central government prohibited onion exports until May 3, 2024 to stabilize domestic prices.",
        "source_url": "https://pib.gov.in/",
    },
    {
        "date": date(2024, 5, 4),
        "end_date": date(2024, 9, 12),
        "title": "Onion Export Ban Lifted; 40% Duty & USD 550/t MEP",
        "category": "Policy",
        "crops_affected": ["onion"],
        "note": "Export ban replaced by 40% export duty and Minimum Export Price of USD 550 per tonne.",
        "source_url": "https://pib.gov.in/",
    },
    {
        "date": date(2024, 9, 13),
        "end_date": date(2025, 3, 31),
        "title": "Onion Export Duty Cut to 20% & MEP Removed",
        "category": "Policy",
        "crops_affected": ["onion"],
        "note": "DGFT Notification No. 28/2024-25 removed MEP and reduced onion export duty from 40% to 20%.",
        "source_url": "https://www.dgft.gov.in/",
    },
    {
        "date": date(2025, 4, 1),
        "end_date": None,
        "title": "Onion Export Duty Reduced to Nil (Notification No. 19/2025-Customs)",
        "category": "Policy",
        "crops_affected": ["onion"],
        "note": "PIB release 22 Mar 2025: remaining 20% onion export duty withdrawn effective 1 Apr 2025; exports free.",
        "source_url": "https://pib.gov.in/",
    },
    {
        "date": date(2026, 3, 19),
        "end_date": date(2026, 3, 19),
        "title": "Gudi Padwa (Maharashtra New Year)",
        "category": "Festival",
        "crops_affected": ["onion", "tomato", "potato"],
        "note": "Chaitra Shukla Pratipada; major Maharashtra public holiday and APMC auction closure.",
        "source_url": "https://www.drikpanchang.com/festivals/gudi-padwa/gudi-padwa-date-time.html",
    },
    {
        "date": date(2026, 8, 13),
        "end_date": date(2026, 9, 11),
        "title": "Shravan Fasting Month (Maharashtra Amanta Calendar)",
        "category": "Fasting",
        "crops_affected": ["onion"],
        "note": "Amanta Shravan month in Maharashtra; household onion consumption typically softens.",
        "source_url": "https://www.drikpanchang.com/panchang/month-panchang.html",
    },
    {
        "date": date(2026, 9, 14),
        "end_date": date(2026, 9, 25),
        "title": "Ganeshotsav (Ganesh Chaturthi to Visarjan)",
        "category": "Festival",
        "crops_affected": ["onion", "tomato", "potato"],
        "note": "11-day Ganeshotsav in Maharashtra; community catering increases vegetable off-take.",
        "source_url": "https://www.drikpanchang.com/festivals/ganesh-chaturthi/ganesh-chaturthi-date-time.html",
    },
    {
        "date": date(2026, 10, 11),
        "end_date": date(2026, 10, 20),
        "title": "Shardiya Navratri & Vijayadashami (Dussehra)",
        "category": "Fasting",
        "crops_affected": ["onion", "potato"],
        "note": "Navratri fasting reduces onion demand and increases potato demand; Dussehra on Oct 20.",
        "source_url": "https://www.drikpanchang.com/festivals/navratri/navratri-dates.html",
    },
    {
        "date": date(2026, 11, 8),
        "end_date": date(2026, 11, 11),
        "title": "Diwali (Lakshmi Puja to Bhai Dooj)",
        "category": "Festival",
        "crops_affected": ["onion", "tomato", "potato"],
        "note": "Lakshmi Puja on Nov 8, Bhai Dooj on Nov 11; Maharashtra APMCs observe annual Diwali closure.",
        "source_url": "https://www.drikpanchang.com/diwali/diwali-calendar.html",
    },
]


def main() -> None:
    db = SessionLocal()
    try:
        for ev in MAHARASHTRA_EVENTS:
            stmt = insert(Event).values(**ev).on_conflict_do_update(
                constraint="uq_events_date_title",
                set_={
                    "end_date": ev["end_date"],
                    "category": ev["category"],
                    "crops_affected": ev["crops_affected"],
                    "note": ev["note"],
                    "source_url": ev["source_url"],
                },
            )
            db.execute(stmt)
        db.commit()
        print(f"Events ingested: {len(MAHARASHTRA_EVENTS)} rows")
    finally:
        db.close()


if __name__ == "__main__":
    main()
