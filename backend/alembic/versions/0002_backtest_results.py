"""Add backtest_results table for rolling-origin evaluation.

Revision ID: 0002_backtest_results
Revises: 0001_initial_tables
Create Date: 2026-12-06
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "0002_backtest_results"
down_revision: Union[str, None] = "0001_initial_tables"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "backtest_results",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("run_date", sa.Date(), nullable=False),
        sa.Column("mandi_id", sa.String(64), sa.ForeignKey("mandis.id"), nullable=False),
        sa.Column("crop", sa.String(32), nullable=False),
        sa.Column("target", sa.String(32), nullable=False),
        sa.Column("horizon_days", sa.Integer(), nullable=False),
        sa.Column("model_name", sa.String(64), nullable=False),
        sa.Column("feature_set", sa.String(64), nullable=False, server_default="none"),
        sa.Column("n_folds", sa.Integer(), nullable=False),
        sa.Column("n_test_rows", sa.Integer(), nullable=False),
        sa.Column("mae", sa.Float(), nullable=True),
        sa.Column("rmse", sa.Float(), nullable=True),
        sa.Column("wape", sa.Float(), nullable=True),
        sa.Column("mase", sa.Float(), nullable=True),
        sa.Column("unchanged_share", sa.Float(), nullable=True),
        sa.Column("interval_coverage", sa.Float(), nullable=True),
        sa.Column("interval_width", sa.Float(), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.UniqueConstraint(
            "run_date", "mandi_id", "crop", "target", "horizon_days", "model_name", "feature_set",
            name="uq_backtest_natural",
        ),
    )
    op.create_index("ix_backtest_mandi_crop", "backtest_results", ["mandi_id", "crop", "horizon_days"])


def downgrade() -> None:
    op.drop_table("backtest_results")
