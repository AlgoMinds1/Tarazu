"""Add forecasts and forecast_log tables for nightly precompute.

Revision ID: 0003_forecasts_tables
Revises: 0002_backtest_results
Create Date: 2026-12-06
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0003_forecasts_tables"
down_revision: Union[str, None] = "0002_backtest_results"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "forecasts",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("mandi_id", sa.String(64), sa.ForeignKey("mandis.id"), nullable=False),
        sa.Column("crop", sa.String(32), nullable=False),
        sa.Column("horizon_days", sa.Integer(), nullable=False),
        sa.Column("made_on", sa.Date(), nullable=False),
        sa.Column("variety", sa.String(64), nullable=False),
        sa.Column("price_lower", sa.Float(), nullable=False),
        sa.Column("price_median", sa.Float(), nullable=False),
        sa.Column("price_upper", sa.Float(), nullable=False),
        sa.Column("arrivals_forecast", sa.Float(), nullable=False),
        sa.Column("arrivals_lower", sa.Float(), nullable=False),
        sa.Column("arrivals_upper", sa.Float(), nullable=False),
        sa.Column("drivers", postgresql.JSONB(astext_type=sa.Text()), nullable=False, server_default="[]"),
        sa.Column("sentences", postgresql.JSONB(astext_type=sa.Text()), nullable=False, server_default="{}"),
        sa.Column("model_name", sa.String(32), nullable=False),
        sa.Column("model_impl", sa.String(64), nullable=False),
        sa.Column("reliability", sa.String(32), nullable=False),
        sa.Column("data_freshness", sa.Date(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.UniqueConstraint("mandi_id", "crop", "horizon_days", "made_on", name="uq_forecasts_natural"),
    )
    op.create_index("ix_forecasts_lookup", "forecasts", ["mandi_id", "crop", "horizon_days", "made_on"])

    op.create_table(
        "forecast_log",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("mandi_id", sa.String(64), sa.ForeignKey("mandis.id"), nullable=False),
        sa.Column("crop", sa.String(32), nullable=False),
        sa.Column("horizon_days", sa.Integer(), nullable=False),
        sa.Column("made_on", sa.Date(), nullable=False),
        sa.Column("target_date", sa.Date(), nullable=False),
        sa.Column("source", sa.String(32), nullable=False, server_default="live"),
        sa.Column("variety", sa.String(64), nullable=False),
        sa.Column("price_lower", sa.Float(), nullable=False),
        sa.Column("price_median", sa.Float(), nullable=False),
        sa.Column("price_upper", sa.Float(), nullable=False),
        sa.Column("arrivals_forecast", sa.Float(), nullable=False),
        sa.Column("model_name", sa.String(32), nullable=False),
        sa.Column("data_freshness", sa.Date(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.UniqueConstraint("mandi_id", "crop", "horizon_days", "made_on", "source", name="uq_forecast_log_natural"),
    )


def downgrade() -> None:
    op.drop_table("forecast_log")
    op.drop_table("forecasts")