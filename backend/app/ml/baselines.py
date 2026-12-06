"""
Baseline forecasters for MandiMind Phase 4:
- naive: last reported value at origin date t
- ma7: 7-calendar-day rolling mean of reported values up to date t (no forward-fill)
- seasonal_naive: requires >= 2 years of history; skipped when history < 730 days
"""
import numpy as np
import pandas as pd


def seasonal_naive_available(df: pd.DataFrame) -> tuple[bool, str]:
    if df.empty:
        return False, "Skipped: empty dataset"
    span_days = (df["date"].max() - df["date"].min()).days
    if span_days < 730:
        return (
            False,
            f"Skipped: seasonal-naive requires >= 730 days (2 years); only {span_days} days exist ({df['date'].min().date()} to {df['date'].max().date()}).",
        )
    return True, "OK"


def predict_baselines(df: pd.DataFrame, target_type: str) -> dict[str, pd.Series]:
    """
    Return baseline predictions aligned with df rows (strictly <= origin date t).
    target_type: 'price' or 'arrivals'
    """
    col = "modal_price" if target_type == "price" else "arrival_quintals"
    s_indexed = df.set_index("date")[col].sort_index()
    ma7 = s_indexed.rolling("7D", min_periods=1).mean().reset_index(drop=True)
    return {
        "naive": df[col].astype(float),
        "ma7": ma7.astype(float),
    }
