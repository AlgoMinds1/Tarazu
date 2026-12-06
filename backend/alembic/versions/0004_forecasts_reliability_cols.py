"""Add arrivals_model_name, baseline_type, and reliability fields to forecasts.

Revision ID: 0004_forecasts_reliability_cols
Revises: 0003_forecasts_tables
Create Date: 2026-12-06
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "0004_forecasts_reliability_cols"
down_revision: Union[str, None] = "0003_forecasts_tables"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.alter_column("forecasts", "arrivals_lower", existing_type=sa.Float(), nullable=True)
    op.alter_column("forecasts", "arrivals_upper", existing_type=sa.Float(), nullable=True)
    op.add_column("forecasts", sa.Column("arrivals_model_name", sa.String(64), nullable=False, server_default="baseline"))
    op.add_column("forecasts", sa.Column("price_baseline_type", sa.String(32), nullable=True))
    op.add_column("forecasts", sa.Column("arrivals_baseline_type", sa.String(32), nullable=True))
    op.add_column("forecasts", sa.Column("arrivals_reliability", sa.String(16), nullable=False, server_default="low"))
    op.add_column("forecasts", sa.Column("arrivals_interval_reason", sa.String(64), nullable=True))
    op.add_column("forecasts", sa.Column("price_width_ratio", sa.Float(), nullable=True))
    op.add_column("forecasts", sa.Column("arrivals_width_ratio", sa.Float(), nullable=True))


def downgrade() -> None:
    op.drop_column("forecasts", "arrivals_width_ratio")
    op.drop_column("forecasts", "price_width_ratio")
    op.drop_column("forecasts", "arrivals_interval_reason")
    op.drop_column("forecasts", "arrivals_reliability")
    op.drop_column("forecasts", "arrivals_baseline_type")
    op.drop_column("forecasts", "price_baseline_type")
    op.drop_column("forecasts", "arrivals_model_name")
    op.alter_column("forecasts", "arrivals_upper", existing_type=sa.Float(), nullable=False)
    op.alter_column("forecasts", "arrivals_lower", existing_type=sa.Float(), nullable=False)
