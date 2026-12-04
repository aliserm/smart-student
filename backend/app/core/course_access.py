from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.course import Course, Enrollment
from app.models.user import User


def get_teacher_course(
    course_id: int,
    user: User,
    db: Session,
) -> Course:
    course = db.get(Course, course_id)

    if (
        user.role != "teacher"
        or course is None
        or course.teacher_id != user.id
    ):
        raise HTTPException(
            status_code=404,
            detail="Пән табылмады немесе қолжетімді емес",
        )

    return course


def get_student_course(
    course_id: int,
    user: User,
    db: Session,
) -> Course:
    enrollment = db.get(
        Enrollment,
        (course_id, user.id),
    )

    course = db.get(Course, course_id)

    if (
        user.role != "student"
        or enrollment is None
        or course is None
    ):
        raise HTTPException(
            status_code=404,
            detail="Пән табылмады немесе қолжетімді емес",
        )

    return course