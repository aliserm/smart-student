from sqlalchemy import ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Course(Base):
    __tablename__ = "courses"

    id: Mapped[int] = mapped_column(primary_key=True)

    title: Mapped[str] = mapped_column(String(150))

    description: Mapped[str] = mapped_column(
        Text,
        default="",
    )

    teacher_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        index=True,
    )

    join_code: Mapped[str] = mapped_column(
        String(12),
        unique=True,
        index=True,
    )


class Enrollment(Base):
    __tablename__ = "enrollments"

    course_id: Mapped[int] = mapped_column(
        ForeignKey("courses.id"),
        primary_key=True,
    )

    student_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        primary_key=True,
        index=True,
    )