from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.database import get_db
from app.models.assignment import Assignment, Submission
from app.models.course import Course, Enrollment
from app.models.profile import StudentProfile
from app.models.questionnaire import QuestionnaireResult
from app.models.user import User
from app.schemas.career import CareerResponse
from app.services.career import evaluate_career
from app.services.career_catalog import CAREERS
from app.services.questionnaire import VERSION, calculate_scores


router = APIRouter(
    prefix="/api/career",
    tags=["Мансап навигаторы"],
)


@router.get(
    "/recommendations",
    response_model=CareerResponse,
)
def recommendations(
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    stored_profile = db.get(StudentProfile, user.id)

    profile = {
        "interests": stored_profile.interests if stored_profile else [],
        "skills": stored_profile.skills if stored_profile else [],
        "study_program": stored_profile.study_program if stored_profile else "",
        "goal": stored_profile.goal if stored_profile else "",
    }

    stored_survey = db.get(QuestionnaireResult, user.id)
    survey = None

    if stored_survey and stored_survey.version == VERSION:
        calculated = calculate_scores(stored_survey.answers)
        survey = {
            item["category"]: item["interest_index"]
            for item in calculated["scores"]
        }

    rows = db.execute(
        select(
            Course.id,
            Course.title,
            func.avg(Submission.score),
            func.count(Submission.assignment_id),
        )
        .select_from(Course)
        .join(
            Assignment,
            Assignment.course_id == Course.id,
        )
        .join(
            Submission,
            Submission.assignment_id == Assignment.id,
        )
        .join(
            Enrollment,
            Enrollment.course_id == Course.id,
        )
        .where(
            Submission.student_id == user.id,
            Enrollment.student_id == user.id,
            Submission.score.is_not(None),
        )
        .group_by(Course.id, Course.title)
    ).all()

    grades = [
        {
            "course_id": course_id,
            "title": title,
            "average_score": round(float(average), 2),
            "graded_count": count,
        }
        for course_id, title, average, count in rows
    ]

    missing = []

    if survey is None:
        missing.append("Қызығушылық сауалнамасын өтіңіз.")

    if not profile["interests"]:
        missing.append("Профильге қызығушылықтарыңызды қосыңыз.")

    if not profile["skills"]:
        missing.append("Өзіңіз меңгерген дағдыларды көрсетіңіз.")

    if not profile["study_program"]:
        missing.append("Оқу бағытыңызды көрсетіңіз.")

    if not profile["goal"]:
        missing.append("Жеке оқу немесе мансап мақсатын жазыңыз.")

    if not grades:
        missing.append("Күнделікте бағаланған тапсырмалар әзірге жоқ.")

    notes = [
        "Каталог пен салмақтар MVP үшін авторлық ережелермен берілген.",
        "Сәйкестік индексі жұмысқа орналасу немесе табыс ықтималдығы емес.",
        "Деректердің қамтылуы — есептеуге қатысқан бастапқы салмақтардың қосындысы.",
        "Қызығушылықтар, мақсат және пәндер атауы кілтсөздермен салыстырылады.",
        "Дағдылар студенттің өзі көрсеткен мәліметтерге негізделеді.",
    ]

    base_response = {
        "method_version": "career-rules-v1",
        "generated_at": datetime.now(timezone.utc),
        "missing_inputs": missing,
        "notes": notes,
    }

    # Кемінде қызығушылық туралы бір дерек көзі қажет.
    if survey is None and not profile["interests"]:
        return {
            **base_response,
            "status": "needs_data",
            "recommendations": [],
        }

    items = [
        evaluate_career(
            career=career,
            profile=profile,
            survey=survey,
            grades=grades,
        )
        for career in CAREERS
    ]

    items.sort(
        key=lambda item: (-item["match_index"], item["title"])
    )

    previous_score = None
    rank = 0

    for index, item in enumerate(items):
        if item["match_index"] != previous_score:
            rank = index + 1

        item["rank"] = rank
        previous_score = item["match_index"]

    return {
        **base_response,
        "status": "ready",
        "recommendations": items,
    }