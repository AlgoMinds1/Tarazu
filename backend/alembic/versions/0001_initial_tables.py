"""Initial Phase 3 tables: mandis, prices, arrivals, weather, events

Revision ID: 0001_initial_tables
Revises:
Create Date: 2026-12-06
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0001_initial_tables"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "mandis",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("name", sa.String(128), nullable=False),
        sa.Column("agmarknet_name", sa.String(160), nullable=False),
        sa.Column("district", sa.String(64), nullable=False),
        sa.Column("state", sa.String(64), nullable=False, server_default="Maharashtra"),
        sa.Column("lat", sa.Float(), nullable=False),
        sa.Column("lng", sa.Float(), nullable=False),
        sa.Column("distance_km", sa.Float(), nullable=False, server_default="0"),
        sa.Column("is_neighbour_only", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("eligible_crops", postgresql.JSONB(astext_type=sa.Text()), nullable=False, server_default="[]"),
        sa.Column("transport_per_q", sa.Float(), nullable=False, server_default="100"),
        sa.Column("commission_pct", sa.Float(), nullable=False, server_default="4.0"),
        sa.Column("handling_per_q", sa.Float(), nullable=False, server_default="35"),
        sa.Column("shrinkage_pct", sa.Float(), nullable=False, server_default="1.5"),
    )

    op.create_table(
        "prices",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("mandi_id", sa.String(64), sa.ForeignKey("mandis.id"), nullable=False),
        sa.Column("crop", sa.String(32), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("variety", sa.String(64), nullable=False),
        sa.Column("grade", sa.String(32), nullable=False),
        sa.Column("min_price", sa.Float(), nullable=False),
        sa.Column("max_price", sa.Float(), nullable=False),
        sa.Column("modal_price", sa.Float(), nullable=False),
        sa.Column("price_unit", sa.String(32), nullable=False, server_default="Rs./Quintal"),
        sa.Column("is_primary_variety", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("days_since_last_report", sa.Integer(), nullable=True),
        sa.Column("price_changed_flag", sa.Boolean(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.UniqueConstraint("mandi_id", "crop", "date", "variety", "grade", name="uq_prices_natural"),
    )
    op.create_index("ix_prices_mandi_crop_date", "prices", ["mandi_id", "crop", "date"])

    op.create_table(
        "arrivals",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("mandi_id", sa.String(64), sa.ForeignKey("mandis.id"), nullable=False),
        sa.Column("crop", sa.String(32), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("variety", sa.String(64), nullable=False),
        sa.Column("grade", sa.String(32), nullable=False),
        sa.Column("arrival_quintals", sa.Float(), nullable=False),
        sa.Column("source_value", sa.Float(), nullable=False),
        sa.Column("source_unit", sa.String(32), nullable=False),
        sa.Column("is_primary_variety", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("is_outlier", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("days_since_last_report", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.UniqueConstraint("mandi_id", "crop", "date", "variety", "grade", name="uq_arrivals_natural"),
    )
    op.create_index("ix_arrivals_mandi_crop_date", "arrivals", ["mandi_id", "crop", "date"])

    op.create_table(
        "weather",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("mandi_id", sa.String(64), sa.ForeignKey("mandis.id"), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("temp_max_c", sa.Float(), nullable=True),
        sa.Column("temp_min_c", sa.Float(), nullable=True),
        sa.Column("precipitation_mm", sa.Float(), nullable=True),
        sa.Column("rain_mm", sa.Float(), nullable=True),
        sa.Column("source", sa.String(64), nullable=False, server_default="open-meteo"),
        sa.UniqueConstraint("mandi_id", "date", name="uq_weather_mandi_date"),
    )
    op.create_index("ix_weather_mandi_date", "weather", ["mandi_id", "date"])

    op.create_table(
        "events",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("end_date", sa.Date(), nullable=True),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("category", sa.String(32), nullable=False),
        sa.Column("crops_affected", postgresql.JSONB(astext_type=sa.Text()), nullable=False, server_default="[]"),
        sa.Column("note", sa.Text(), nullable=False),
        sa.Column("source_url", sa.Text(), nullable=False),
        sa.UniqueConstraint("date", "title", name="uq_events_date_title"),
    )
    op.create_index("ix_events_date", "events", ["date"])


def downgrade() -> None:
    op.drop_table("events")
    op.drop_table("weather")
    op.drop_table("arrivals")
    op.drop_table("prices")
    op.drop_table("mandis")
