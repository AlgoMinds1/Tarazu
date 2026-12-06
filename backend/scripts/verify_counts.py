"""Print row counts per table and per mandi x crop (with first/last date)."""
import sys
from pathlib import Path
from sqlalchemy import text

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.db import engine  # noqa: E402

with engine.connect() as conn:
    print("=== TABLE TOTALS ===")
    for tbl in ["mandis", "prices", "arrivals", "weather", "events"]:
        cnt = conn.execute(text(f"SELECT COUNT(*) FROM {tbl}")).scalar()
        print(f"  {tbl:10s}: {cnt}")

    print("\n=== PRICES PER MANDI x CROP ===")
    rows = conn.execute(
        text(
            """
            SELECT p.mandi_id, p.crop, COUNT(*) AS rows,
                   MIN(p.date) AS first_date, MAX(p.date) AS last_date,
                   MAX(CASE WHEN p.is_primary_variety THEN p.variety END) AS primary_variety,
                   SUM(CASE WHEN p.is_primary_variety THEN 1 ELSE 0 END) AS primary_rows
            FROM prices p
            GROUP BY p.mandi_id, p.crop
            ORDER BY p.crop, p.mandi_id
            """
        )
    ).fetchall()
    for r in rows:
        print(f"  {r.mandi_id:20s} | {r.crop:7s} | rows={r.rows:4d} | {r.first_date}..{r.last_date} | primary={r.primary_variety}({r.primary_rows})")

    print("\n=== ARRIVALS PER MANDI x CROP ===")
    arows = conn.execute(
        text(
            """
            SELECT a.mandi_id, a.crop, COUNT(*) AS rows,
                   MIN(a.date) AS first_date, MAX(a.date) AS last_date,
                   SUM(CASE WHEN a.is_outlier THEN 1 ELSE 0 END) AS outliers
            FROM arrivals a
            GROUP BY a.mandi_id, a.crop
            ORDER BY a.crop, a.mandi_id
            """
        )
    ).fetchall()
    for r in arows:
        print(f"  {r.mandi_id:20s} | {r.crop:7s} | rows={r.rows:4d} | {r.first_date}..{r.last_date} | outliers={r.outliers}")
