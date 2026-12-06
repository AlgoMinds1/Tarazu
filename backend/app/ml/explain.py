"""
Step 6: Rule-based forecast driver explanations & en/hi/mr templates.
No SHAP for baseline-served forecasts. All numbers come strictly from data, never an LLM.
"""
from datetime import date, timedelta
import pandas as pd
from sqlalchemy.orm import Session

from app.models import Event

DISCLAIMER = {
    "en": "Explains the forecast inputs, not real-world causation.",
    "hi": "यह पूर्वानुमान के इनपुट को दर्शाता है, वास्तविक कारण-प्रभाव को नहीं।",
    "mr": "हे अंदाजातील घटकांचे स्पष्टीकरण देते, प्रत्यक्ष कार्यकारणभाव नाही.",
}


def build_rule_drivers(
    db: Session,
    row: pd.Series,
    arr_roll_14d: float | None,
    crop: str,
    horizon_days: int,
) -> dict:
    """
    Build structured top drivers and localized plain-language sentences (en, hi, mr)
    from a single origin row of build_mandi_crop_dataset().
    """
    drivers = []
    origin_date: date = row["date"].date() if hasattr(row["date"], "date") else row["date"]
    modal = float(row["modal_price"])
    p_ma7 = float(row["price_roll_7d"]) if pd.notna(row["price_roll_7d"]) else modal
    arr = float(row["arrival_quintals"]) if pd.notna(row["arrival_quintals"]) else None
    rain_7d = float(row["rain_7d_sum"]) if pd.notna(row["rain_7d_sum"]) else 0.0
    temp_max = float(row["temp_max_c"]) if pd.notna(row["temp_max_c"]) else None

    # 1. Last price vs 7-day average
    p_pct = ((modal - p_ma7) / p_ma7 * 100.0) if p_ma7 > 0 else 0.0
    p_dir = "up" if p_pct >= 0 else "down"
    drivers.append(
        {
            "feature": "price_vs_7d_avg",
            "label": f"Last price vs 7d avg ({p_pct:+.1f}%)",
            "value": round(modal, 1),
            "direction": p_dir,
            "contribution": round(modal - p_ma7, 1),
        }
    )

    # 2. Arrivals vs 14-day average
    a_pct = None
    if arr is not None and arr_roll_14d and arr_roll_14d > 0:
        a_pct = (arr - arr_roll_14d) / arr_roll_14d * 100.0
        a_dir = "down" if a_pct > 5 else ("up" if a_pct < -5 else "neutral")
        drivers.append(
            {
                "feature": "arrivals_vs_14d_avg",
                "label": f"Arrivals vs 14d avg ({a_pct:+.1f}%)",
                "value": round(arr, 1),
                "direction": a_dir,
                "contribution": round(arr - arr_roll_14d, 1),
            }
        )

    # 3. Weather (7d rain + max temp)
    drivers.append(
        {
            "feature": "weather_7d_rain",
            "label": f"7d rain {rain_7d:.1f} mm" + (f", max {temp_max:.0f}°C" if temp_max is not None else ""),
            "value": round(rain_7d, 1),
            "direction": "up" if rain_7d > 10 else "neutral",
            "contribution": round(rain_7d, 1),
        }
    )

    # 4. Upcoming festival / fasting / policy event in [origin_date, origin_date + horizon_days]
    horizon_end = origin_date + timedelta(days=horizon_days)
    upcoming_events = []
    for ev in db.query(Event).all():
        affected = [c.lower() for c in (ev.crops_affected or [])]
        if affected and crop.lower() not in affected:
            continue
        ev_end = ev.end_date or ev.date
        if ev.date <= horizon_end and ev_end >= origin_date:
            upcoming_events.append(ev)

    if upcoming_events:
        ev = upcoming_events[0]
        drivers.append(
            {
                "feature": f"event_{ev.category.lower()}",
                "label": f"{ev.category}: {ev.title}",
                "value": 1,
                "direction": "down" if ev.category.lower() == "fasting" else "up",
                "contribution": 1,
            }
        )

    # Plain-language sentence templates in en, hi, mr
    arr_en = f"arrivals are {a_pct:+.1f}% vs the 14-day average" if a_pct is not None else "arrival data is limited"
    arr_hi = f"आवक 14-दिन के औसत से {a_pct:+.1f}% है" if a_pct is not None else "आवक डेटा सीमित है"
    arr_mr = f"आवक १४ दिवसांच्या सरासरीपेक्षा {a_pct:+.1f}% आहे" if a_pct is not None else "आवक डेटा मर्यादित आहे"

    ev_en = f" Upcoming {upcoming_events[0].category.lower()}: {upcoming_events[0].title}." if upcoming_events else ""
    ev_hi = f" आगामी {upcoming_events[0].category}: {upcoming_events[0].title}।" if upcoming_events else ""
    ev_mr = f" आगामी {upcoming_events[0].category}: {upcoming_events[0].title}." if upcoming_events else ""

    sentences = {
        "en": (
            f"Latest modal price (₹{modal:,.0f}/q) is {p_pct:+.1f}% vs the 7-day average, "
            f"{arr_en}, and 7-day rain is {rain_7d:.1f} mm.{ev_en} {DISCLAIMER['en']}"
        ),
        "hi": (
            f"ताज़ा मॉडल भाव (₹{modal:,.0f}/क्विंटल) 7-दिन के औसत से {p_pct:+.1f}% है, "
            f"{arr_hi}, और 7-दिन की बारिश {rain_7d:.1f} मिमी है।{ev_hi} {DISCLAIMER['hi']}"
        ),
        "mr": (
            f"ताजा सर्वसाधारण भाव (₹{modal:,.0f}/क्विंटल) ७ दिवसांच्या सरासरीपेक्षा {p_pct:+.1f}% आहे, "
            f"{arr_mr}, आणि ७ दिवसांचा पाऊस {rain_7d:.1f} मिमी आहे.{ev_mr} {DISCLAIMER['mr']}"
        ),
    }

    return {"drivers": drivers, "sentences": sentences}
