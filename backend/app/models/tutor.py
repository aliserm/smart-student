from datetime import datetime, timezone

from sqlalchemy import CheckConstraint, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class TutorChat(Base):
    __tablename__ = "tutor_chats"

    id: Mapped[int] = mapped_column(primary_key=True)

    student_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        index=True,
    )

    assignment_id: Mapped[int | None] = mapped_column(
        ForeignKey("assignments.id"),
        nullable=True,
        default=None,
    )

    title: Mapped[str] = mapped_column(String(150))

    created_at: Mapped[str] = mapped_column(
        String(40),
        default=utc_now,
    )

    updated_at: Mapped[str] = mapped_column(
        String(40),
        default=utc_now,
    )

    consented_at: Mapped[str] = mapped_column(String(40))

    turn_count: Mapped[int] = mapped_column(default=0)

    # Бір әңгімеде екі жауап қатар жасалмауы үшін.
    lock_token: Mapped[str | None] = mapped_column(
        String(64),
        nullable=True,
        default=None,
    )

    locked_until: Mapped[int] = mapped_column(default=0)


class TutorMessage(Base):
    __tablename__ = "tutor_messages"

    __table_args__ = (
        CheckConstraint(
            "role IN ('user', 'assistant')",
            name="valid_tutor_message_role",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)

    chat_id: Mapped[int] = mapped_column(
        ForeignKey("tutor_chats.id"),
        index=True,
    )

    role: Mapped[str] = mapped_column(String(20))
    content: Mapped[str] = mapped_column(Text)

    created_at: Mapped[str] = mapped_column(
        String(40),
        default=utc_now,
    )