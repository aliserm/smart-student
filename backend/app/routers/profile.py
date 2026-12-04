from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.database import get_db
from app.models.profile import StudentProfile
from app.models.user import User
from app.schemas.profile import ProfileInput, ProfileOutput


router = APIRouter(
    prefix="/api/profile",
    tags=["Студент профилі"],
)


@router.get("/me", response_model=ProfileOutput)
def get_my_profile(
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    profile = db.get(StudentProfile, user.id)

    if profile is None:
        return ProfileOutput(
            user_id=user.id,
            institution="",
            study_program="",
            study_year=None,
            interests=[],
            skills=[],
            goal="",
        )

    return profile


@router.put("/me", response_model=ProfileOutput)
def save_my_profile(
    data: ProfileInput,
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    profile = db.get(StudentProfile, user.id)

    if profile is None:
        profile = StudentProfile(user_id=user.id)
        db.add(profile)

    for field, value in data.model_dump().items():
        setattr(profile, field, value)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Профиль қатар өзгертілді. Қайта сақтап көріңіз.",
        )

    db.refresh(profile)
    return profile