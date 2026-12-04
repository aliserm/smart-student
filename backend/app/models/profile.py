from sqlalchemy import ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        primary_key=True,
    )

    institution: Mapped[str] = mapped_column(
        String(150),
        default="",
    )

    study_program: Mapped[str] = mapped_column(
        String(150),
        default="",
    )

    study_year: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
        default=None,
    )

    interests: Mapped[list[str]] = mapped_column(
        JSON,
        default=list,
    )

    skills: Mapped[list[str]] = mapped_column(
        JSON,
        default=list,
    )

    goal: Mapped[str] = mapped_column(
        Text,
        default="",
    )