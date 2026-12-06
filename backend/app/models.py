from datetime import date, datetime
from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base


class Mandi(Base):
    __tablename__ = "mandis"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(128), nullable=False)
    agmarknet_name: Mapped[str] = mapped_column(String(160), nullable=False)
    district: Mapped[str] = mapped_column(String(64), nullable=False)
    state: Mapped[str] = mapped_column(String(64), nullable=False, default="Maharashtra")
    lat: Mapped[float] = mapped_column(Float, nullable=False)
    lng: Mapped[float] = mapped_column(Float, nullable=False)
    distance_km: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    is_neighbour_only: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    eligible_crops: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    transport_per_q: Mapped[float] = mapped_column(Float, nullable=False, default=100.0)
    commission_pct: Mapped[float] = mapped_column(Float, nullable=False, default=4.0)
    handling_per_q: Mapped[float] = mapped_column(Float, nullable=False, default=35.0)
    shrinkage_pct: Mapped[float] = mapped_column(Float, nullable=False, default=1.5)


class Price(Base):
    __tablename__ = "prices"
    __table_args__ = (
        UniqueConstraint("mandi_id", "crop", "date", "variety", "grade", name="uq_prices_natural"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    mandi_id: Mapped[str] = mapped_column(String(64), ForeignKey("mandis.id"), nullable=False, index=True)
    crop: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    variety: Mapped[str] = mapped_column(String(64), nullable=False)
    grade: Mapped[str] = mapped_column(String(32), nullable=False)
    min_price: Mapped[float] = mapped_column(Float, nullable=False)
    max_price: Mapped[float] = mapped_column(Float, nullable=False)
    modal_price: Mapped[float] = mapped_column(Float, nullable=False)
    price_unit: Mapped[str] = mapped_column(String(32), nullable=False, default="Rs./Quintal")
    is_primary_variety: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    days_since_last_report: Mapped[int | None] = mapped_column(Integer, nullable=True)
    price_changed_flag: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Arrival(Base):
    __tablename__ = "arrivals"
    __table_args__ = (
        UniqueConstraint("mandi_id", "crop", "date", "variety", "grade", name="uq_arrivals_natural"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    mandi_id: Mapped[str] = mapped_column(String(64), ForeignKey("mandis.id"), nullable=False, index=True)
    crop: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    variety: Mapped[str] = mapped_column(String(64), nullable=False)
    grade: Mapped[str] = mapped_column(String(32), nullable=False)
    arrival_quintals: Mapped[float] = mapped_column(Float, nullable=False)
    source_value: Mapped[float] = mapped_column(Float, nullable=False)
    source_unit: Mapped[str] = mapped_column(String(32), nullable=False)
    is_primary_variety: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_outlier: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    days_since_last_report: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Weather(Base):
    __tablename__ = "weather"
    __table_args__ = (
        UniqueConstraint("mandi_id", "date", name="uq_weather_mandi_date"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    mandi_id: Mapped[str] = mapped_column(String(64), ForeignKey("mandis.id"), nullable=False, index=True)
    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    temp_max_c: Mapped[float | None] = mapped_column(Float, nullable=True)
    temp_min_c: Mapped[float | None] = mapped_column(Float, nullable=True)
    precipitation_mm: Mapped[float | None] = mapped_column(Float, nullable=True)
    rain_mm: Mapped[float | None] = mapped_column(Float, nullable=True)
    source: Mapped[str] = mapped_column(String(64), nullable=False, default="open-meteo")


class Event(Base):
    __tablename__ = "events"
    __table_args__ = (
        UniqueConstraint("date", "title", name="uq_events_date_title"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    category: Mapped[str] = mapped_column(String(32), nullable=False)  # Festival, Fasting, Policy
    crops_affected: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    note: Mapped[str] = mapped_column(Text, nullable=False)
    source_url: Mapped[str] = mapped_column(Text, nullable=False)


class BacktestResult(Base):
    __tablename__ = "backtest_results"
    __table_args__ = (
        UniqueConstraint(
            "run_date", "mandi_id", "crop", "target", "horizon_days", "model_name", "feature_set",
            name="uq_backtest_natural",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    run_date: Mapped[date] = mapped_column(Date, nullable=False)
    mandi_id: Mapped[str] = mapped_column(String(64), ForeignKey("mandis.id"), nullable=False)
    crop: Mapped[str] = mapped_column(String(32), nullable=False)
    target: Mapped[str] = mapped_column(String(32), nullable=False)
    horizon_days: Mapped[int] = mapped_column(Integer, nullable=False)
    model_name: Mapped[str] = mapped_column(String(64), nullable=False)
    feature_set: Mapped[str] = mapped_column(String(64), nullable=False, default="none")
    n_folds: Mapped[int] = mapped_column(Integer, nullable=False)
    n_test_rows: Mapped[int] = mapped_column(Integer, nullable=False)
    mae: Mapped[float | None] = mapped_column(Float, nullable=True)
    rmse: Mapped[float | None] = mapped_column(Float, nullable=True)
    wape: Mapped[float | None] = mapped_column(Float, nullable=True)
    mase: Mapped[float | None] = mapped_column(Float, nullable=True)
    unchanged_share: Mapped[float | None] = mapped_column(Float, nullable=True)
    interval_coverage: Mapped[float | None] = mapped_column(Float, nullable=True)
    interval_width: Mapped[float | None] = mapped_column(Float, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Forecast(Base):
    __tablename__ = "forecasts"
    __table_args__ = (
        UniqueConstraint("mandi_id", "crop", "horizon_days", "made_on", name="uq_forecasts_natural"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    mandi_id: Mapped[str] = mapped_column(String(64), ForeignKey("mandis.id"), nullable=False, index=True)
    crop: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    horizon_days: Mapped[int] = mapped_column(Integer, nullable=False)
    made_on: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    variety: Mapped[str] = mapped_column(String(64), nullable=False)
    price_lower: Mapped[float] = mapped_column(Float, nullable=False)
    price_median: Mapped[float] = mapped_column(Float, nullable=False)
    price_upper: Mapped[float] = mapped_column(Float, nullable=False)
    arrivals_forecast: Mapped[float] = mapped_column(Float, nullable=False)
    arrivals_lower: Mapped[float | None] = mapped_column(Float, nullable=True)
    arrivals_upper: Mapped[float | None] = mapped_column(Float, nullable=True)
    arrivals_model_name: Mapped[str] = mapped_column(String(64), nullable=False, default="baseline")
    price_baseline_type: Mapped[str | None] = mapped_column(String(32), nullable=True)
    arrivals_baseline_type: Mapped[str | None] = mapped_column(String(32), nullable=True)
    arrivals_reliability: Mapped[str] = mapped_column(String(16), nullable=False, default="low")
    arrivals_interval_reason: Mapped[str | None] = mapped_column(String(64), nullable=True)
    price_width_ratio: Mapped[float | None] = mapped_column(Float, nullable=True)
    arrivals_width_ratio: Mapped[float | None] = mapped_column(Float, nullable=True)
    drivers: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    sentences: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    model_name: Mapped[str] = mapped_column(String(32), nullable=False)
    model_impl: Mapped[str] = mapped_column(String(64), nullable=False)
    reliability: Mapped[str] = mapped_column(String(32), nullable=False)
    data_freshness: Mapped[date] = mapped_column(Date, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class ForecastLog(Base):
    __tablename__ = "forecast_log"
    __table_args__ = (
        UniqueConstraint("mandi_id", "crop", "horizon_days", "made_on", "source", name="uq_forecast_log_natural"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    mandi_id: Mapped[str] = mapped_column(String(64), ForeignKey("mandis.id"), nullable=False)
    crop: Mapped[str] = mapped_column(String(32), nullable=False)
    horizon_days: Mapped[int] = mapped_column(Integer, nullable=False)
    made_on: Mapped[date] = mapped_column(Date, nullable=False)
    target_date: Mapped[date] = mapped_column(Date, nullable=False)
    source: Mapped[str] = mapped_column(String(32), nullable=False, default="live")
    variety: Mapped[str] = mapped_column(String(64), nullable=False)
    price_lower: Mapped[float] = mapped_column(Float, nullable=False)
    price_median: Mapped[float] = mapped_column(Float, nullable=False)
    price_upper: Mapped[float] = mapped_column(Float, nullable=False)
    arrivals_forecast: Mapped[float] = mapped_column(Float, nullable=False)
    model_name: Mapped[str] = mapped_column(String(32), nullable=False)
    data_freshness: Mapped[date] = mapped_column(Date, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
