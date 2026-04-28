"""Add user profile fields

Revision ID: b8c4d3a9f21e
Revises: d5bf9e4f1f51
Create Date: 2026-04-06 19:05:00.000000

"""

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = "b8c4d3a9f21e"
down_revision = "d5bf9e4f1f51"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("user", sa.Column("first_name", sa.String(length=100), nullable=True))
    op.add_column("user", sa.Column("last_name", sa.String(length=100), nullable=True))
    op.add_column("user", sa.Column("bio", sa.String(length=2000), nullable=True))
    op.add_column("user", sa.Column("location", sa.String(length=200), nullable=True))
    op.add_column("user", sa.Column("experience_years", sa.Integer(), nullable=True))
    op.add_column("user", sa.Column("phone", sa.String(length=50), nullable=True))
    op.add_column("user", sa.Column("github_url", sa.String(length=255), nullable=True))
    op.add_column("user", sa.Column("gitlab_url", sa.String(length=255), nullable=True))
    op.add_column("user", sa.Column("portfolio_url", sa.String(length=255), nullable=True))
    op.add_column("user", sa.Column("company_name", sa.String(length=255), nullable=True))


def downgrade():
    op.drop_column("user", "company_name")
    op.drop_column("user", "portfolio_url")
    op.drop_column("user", "gitlab_url")
    op.drop_column("user", "github_url")
    op.drop_column("user", "phone")
    op.drop_column("user", "experience_years")
    op.drop_column("user", "location")
    op.drop_column("user", "bio")
    op.drop_column("user", "last_name")
    op.drop_column("user", "first_name")
