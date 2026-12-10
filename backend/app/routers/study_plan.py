from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update
from sqlalchemy.dialects.sqlite import insert
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.database import get_db
from app.models.study_plan import StudyPlan, StudyPlanStep
from app.models.user import User
from app.routers.career import recommendations as career_recommendations
from app.schemas.study_plan import (
    StudyPlanCreate,
    StudyPlanOut,
    StudyPlanStepOut,
    StudyPlanStepUpdate,
)


router = APIRouter(prefix="/api/study-plans", tags=["Жеке оқу жоспары"])
student_only = require_roles("student")


@router.get("", response_model=list[StudyPlanOut])
def list_study_plans(
    user: User = Depends(student_only),
    db: Session = Depends(get_db),
):
    statement = (
        select(StudyPlan)
        .where(StudyPlan.student_id == user.id)
        .order_by(StudyPlan.career_title, StudyPlan.career_id)
    )
    return db.scalars(statement).all()


@router.post("", response_model=StudyPlanOut)
def create_study_plan(
    data: StudyPlanCreate,
    user: User = Depends(student_only),
    db: Session = Depends(get_db),
    career_data: dict = Depends(career_recommendations),
):
    plan_key = (user.id, data.career_id)
    existing = db.get(StudyPlan, plan_key)
    if existing is not None:
        return existing

    if career_data["status"] == "needs_data":
        raise HTTPException(
            status_code=409,
            detail="Оқу жоспарын жасау үшін алдымен мансап ұсыныстарын алыңыз.",
        )

    career = next(
        (item for item in career_data["recommendations"] if item["id"] == data.career_id),
        None,
    )
    if career is None:
        raise HTTPException(status_code=404, detail="Мансап бағыты табылмады.")

    statement = (
        insert(StudyPlan)
        .values(
            student_id=user.id,
            career_id=career["id"],
            career_title=career["title"],
        )
        .on_conflict_do_nothing(index_elements=["student_id", "career_id"])
        .returning(StudyPlan.career_id)
    )
    created = db.scalar(statement)

    if created is not None:
        db.add_all([
            StudyPlanStep(
                student_id=user.id,
                career_id=career["id"],
                position=position,
                text=text,
            )
            for position, text in enumerate(career["next_steps"], start=1)
        ])

    db.commit()
    return db.get(StudyPlan, plan_key)


@router.patch("/{career_id}/steps/{position}", response_model=StudyPlanStepOut)
def update_study_plan_step(
    career_id: str,
    position: int,
    data: StudyPlanStepUpdate,
    user: User = Depends(student_only),
    db: Session = Depends(get_db),
):
    statement = (
        update(StudyPlanStep)
        .where(
            StudyPlanStep.student_id == user.id,
            StudyPlanStep.career_id == career_id,
            StudyPlanStep.position == position,
        )
        .values(completed=data.completed)
        .returning(StudyPlanStep)
    )
    step = db.scalar(statement)
    if step is None:
        raise HTTPException(status_code=404, detail="Оқу қадамы табылмады.")

    db.commit()
    return step