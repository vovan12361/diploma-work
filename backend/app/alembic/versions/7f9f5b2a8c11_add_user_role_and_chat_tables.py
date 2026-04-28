"""Add user role and chat tables

Revision ID: 7f9f5b2a8c11
Revises: fe56fa70289e
Create Date: 2026-04-02 00:00:00.000000

"""

from alembic import op
import sqlalchemy as sa
import sqlmodel.sql.sqltypes

# revision identifiers, used by Alembic.
revision = "7f9f5b2a8c11"
down_revision = "fe56fa70289e"
branch_labels = None
depends_on = None


def upgrade():
    user_role_enum = sa.Enum("student", "company", "mentor", name="userrole")
    user_role_enum.create(op.get_bind(), checkfirst=True)

    op.add_column(
        "user",
        sa.Column(
            "role",
            user_role_enum,
            nullable=False,
            server_default="student",
        ),
    )
    op.create_index(op.f("ix_user_role"), "user", ["role"], unique=False)

    op.create_table(
        "chat_conversation",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("direct_key", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("participant_a_id", sa.UUID(), nullable=False),
        sa.Column("participant_b_id", sa.UUID(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["participant_a_id"], ["user.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["participant_b_id"], ["user.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_chat_conversation_direct_key"),
        "chat_conversation",
        ["direct_key"],
        unique=True,
    )
    op.create_index(
        op.f("ix_chat_conversation_participant_a_id"),
        "chat_conversation",
        ["participant_a_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_chat_conversation_participant_b_id"),
        "chat_conversation",
        ["participant_b_id"],
        unique=False,
    )

    op.create_table(
        "chat_message",
        sa.Column("content", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("conversation_id", sa.UUID(), nullable=False),
        sa.Column("sender_id", sa.UUID(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["conversation_id"], ["chat_conversation.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["sender_id"], ["user.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_chat_message_conversation_id"),
        "chat_message",
        ["conversation_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_chat_message_sender_id"),
        "chat_message",
        ["sender_id"],
        unique=False,
    )


def downgrade():
    op.drop_index(op.f("ix_chat_message_sender_id"), table_name="chat_message")
    op.drop_index(op.f("ix_chat_message_conversation_id"), table_name="chat_message")
    op.drop_table("chat_message")

    op.drop_index(
        op.f("ix_chat_conversation_participant_b_id"),
        table_name="chat_conversation",
    )
    op.drop_index(
        op.f("ix_chat_conversation_participant_a_id"),
        table_name="chat_conversation",
    )
    op.drop_index(
        op.f("ix_chat_conversation_direct_key"),
        table_name="chat_conversation",
    )
    op.drop_table("chat_conversation")

    op.drop_index(op.f("ix_user_role"), table_name="user")
    op.drop_column("user", "role")

    user_role_enum = sa.Enum("student", "company", "mentor", name="userrole")
    user_role_enum.drop(op.get_bind(), checkfirst=True)
