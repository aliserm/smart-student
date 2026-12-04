from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.dialects.sqlite import insert
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.database import get_db
from app.models.questionnaire import QuestionnaireResult
from app.models.user import User
from app.schemas.questionnaire import (
    QuestionnaireInput,
    QuestionnaireOutput,
)
from app.services.questionnaire import (
    CATEGORIES,
    QUESTIONS,
    VERSION,
    calculate_scores,
)


router = APIRouter(
    prefix="/api/questionnaire",
    tags=["Қызығушылық сауалнамасы"],
)


def result_data(result: QuestionnaireResult) -> dict:
    if result.version != VERSION:
        raise HTTPException(
            status_code=409,
            detail="Сауалнама нұсқасы жаңарған. Қайта өтіңіз.",
        )

    calculated = calculate_scores(result.answers)

    return {
        "version": result.version,
        "completed_at": result.completed_at,
        "answers": [
            {
                "question_id": question["id"],
                "value": result.answers[str(question["id"])],
            }
            for question in QUESTIONS
        ],
        **calculated,
    }


@router.get("")
def questionnaire(
    user: User = Depends(require_roles("student")),
):
    return {
        "version": VERSION,
        "title": "Қызығушылықтарымды зерттеу",
        "description": (
            "Әр әрекет сізді қаншалықты қызықтыратынын белгілеңіз. "
            "Дұрыс немесе қате жауап жоқ."
        ),
        "scale": [
            {"value": 1, "label": "Мүлде қызық емес"},
            {"value": 2, "label": "Аз қызықтырады"},
            {"value": 3, "label": "Орташа"},
            {"value": 4, "label": "Қызықтырады"},
            {"value": 5, "label": "Өте қызықтырады"},
        ],
        "categories": CATEGORIES,
        "questions": QUESTIONS,
    }


@router.get(
    "/me",
    response_model=QuestionnaireOutput | None,
)
def my_result(
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    result = db.get(QuestionnaireResult, user.id)

    if result is None:
        return None

    return result_data(result)


@router.put(
    "/me",
    response_model=QuestionnaireOutput,
)
def save_result(
    data: QuestionnaireInput,
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    answers = {
        str(answer.question_id): answer.value
        for answer in data.answers
    }

    completed_at = datetime.now(timezone.utc).isoformat()

    statement = insert(QuestionnaireResult).values(
        student_id=user.id,
        version=data.version,
        answers=answers,
        completed_at=completed_at,
    )

    statement = statement.on_conflict_do_update(
        index_elements=[QuestionnaireResult.student_id],
        set_={
            "version": statement.excluded.version,
            "answers": statement.excluded.answers,
            "completed_at": statement.excluded.completed_at,
        },
    )

    db.execute(statement)
    db.commit()

    result = db.get(QuestionnaireResult, user.id)

    return result_data(result)