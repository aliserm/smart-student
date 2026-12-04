from sqlalchemy import ForeignKey, JSON, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class QuestionnaireResult(Base):
    __tablename__ = "questionnaire_results"

    student_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        primary_key=True,
    )

    version: Mapped[str] = mapped_column(String(30))

    answers: Mapped[dict[str, int]] = mapped_column(JSON)

    completed_at: Mapped[str] = mapped_column(String(40))