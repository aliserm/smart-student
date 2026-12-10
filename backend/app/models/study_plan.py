from sqlalchemy import ForeignKey, ForeignKeyConstraint, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class StudyPlan(Base):
    __tablename__ = "study_plans"

    student_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        primary_key=True,
    )
    career_id: Mapped[str] = mapped_column(String(80), primary_key=True)
    career_title: Mapped[str] = mapped_column(String(150))

    steps: Mapped[list["StudyPlanStep"]] = relationship(
        order_by="StudyPlanStep.position",
        lazy="selectin",
    )


class StudyPlanStep(Base):
    __tablename__ = "study_plan_steps"
    __table_args__ = (
        ForeignKeyConstraint(
            ["student_id", "career_id"],
            ["study_plans.student_id", "study_plans.career_id"],
        ),
    )

    student_id: Mapped[int] = mapped_column(primary_key=True)
    career_id: Mapped[str] = mapped_column(String(80), primary_key=True)
    position: Mapped[int] = mapped_column(primary_key=True)
    text: Mapped[str] = mapped_column(Text)
    completed: Mapped[bool] = mapped_column(default=False)