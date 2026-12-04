from sqlalchemy import (
    Boolean,
    CheckConstraint,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Assignment(Base):
    __tablename__ = "assignments"

    id: Mapped[int] = mapped_column(primary_key=True)

    course_id: Mapped[int] = mapped_column(
        ForeignKey("courses.id"),
        index=True,
    )

    title: Mapped[str] = mapped_column(String(150))
    description: Mapped[str] = mapped_column(Text)

    # Уақыт белдеуі көрсетілген ISO 8601 мәтіні.
    due_at: Mapped[str | None] = mapped_column(
        String(40),
        nullable=True,
    )


class Submission(Base):
    __tablename__ = "submissions"

    __table_args__ = (
        CheckConstraint(
            "score IS NULL OR (score >= 0 AND score <= 100)",
            name="valid_submission_score",
        ),
        CheckConstraint(
            "revision >= 1",
            name="valid_submission_revision",
        ),
    )

    assignment_id: Mapped[int] = mapped_column(
        ForeignKey("assignments.id"),
        primary_key=True,
    )

    student_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        primary_key=True,
        index=True,
    )

    content: Mapped[str] = mapped_column(Text)
    submitted_at: Mapped[str] = mapped_column(String(40))

    revision: Mapped[int] = mapped_column(
        Integer,
        default=1,
    )

    is_late: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
    )

    score: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
        default=None,
    )

    feedback: Mapped[str] = mapped_column(
        Text,
        default="",
    )

    graded_at: Mapped[str | None] = mapped_column(
        String(40),
        nullable=True,
        default=None,
    )