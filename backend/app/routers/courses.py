import secrets

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.course_access import get_teacher_course
from app.core.security import require_roles
from app.database import get_db
from app.models.course import Course, Enrollment
from app.models.user import User
from app.schemas.course import (
    CourseInput,
    CourseOutput,
    CourseStudentOutput,
    JoinCourseInput,
    TeacherCourseOutput,
)


router = APIRouter(
    prefix="/api/courses",
    tags=["Пәндер"],
)


def course_data(course: Course, teacher_name: str) -> dict:
    return {
        "id": course.id,
        "title": course.title,
        "description": course.description,
        "teacher_id": course.teacher_id,
        "teacher_name": teacher_name,
    }


@router.post(
    "",
    response_model=TeacherCourseOutput,
    status_code=201,
)
def create_course(
    data: CourseInput,
    user: User = Depends(require_roles("teacher")),
    db: Session = Depends(get_db),
):
    course = Course(
        title=data.title,
        description=data.description,
        teacher_id=user.id,
        join_code=secrets.token_hex(6).upper(),
    )

    db.add(course)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Пәнді құру орындалмады. Қайта байқап көріңіз.",
        )

    db.refresh(course)

    return {
        **course_data(course, user.full_name),
        "join_code": course.join_code,
    }


@router.get(
    "/teaching",
    response_model=list[TeacherCourseOutput],
)
def teaching_courses(
    user: User = Depends(require_roles("teacher")),
    db: Session = Depends(get_db),
):
    courses = db.scalars(
        select(Course)
        .where(Course.teacher_id == user.id)
        .order_by(Course.id.desc())
    ).all()

    return [
        {
            **course_data(course, user.full_name),
            "join_code": course.join_code,
        }
        for course in courses
    ]


@router.get(
    "/mine",
    response_model=list[CourseOutput],
)
def my_courses(
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    rows = db.execute(
        select(Course, User.full_name)
        .select_from(Course)
        .join(
            Enrollment,
            Enrollment.course_id == Course.id,
        )
        .join(
            User,
            User.id == Course.teacher_id,
        )
        .where(Enrollment.student_id == user.id)
        .order_by(Course.id.desc())
    ).all()

    return [
        course_data(course, teacher_name)
        for course, teacher_name in rows
    ]


@router.post(
    "/join",
    response_model=CourseOutput,
    status_code=201,
)
def join_course(
    data: JoinCourseInput,
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    course = db.scalar(
        select(Course).where(
            Course.join_code == data.join_code
        )
    )

    if course is None:
        raise HTTPException(
            status_code=404,
            detail="Код бойынша пән табылмады",
        )

    existing = db.get(
        Enrollment,
        (course.id, user.id),
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Сіз бұл пәнге тіркелгенсіз",
        )

    teacher = db.get(User, course.teacher_id)

    if teacher is None:
        raise HTTPException(
            status_code=404,
            detail="Пәннің оқытушысы табылмады",
        )

    enrollment = Enrollment(
        course_id=course.id,
        student_id=user.id,
    )

    db.add(enrollment)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Сіз бұл пәнге тіркелгенсіз",
        )

    return course_data(course, teacher.full_name)


@router.get(
    "/{course_id}/students",
    response_model=list[CourseStudentOutput],
)
def course_students(
    course_id: int,
    user: User = Depends(require_roles("teacher")),
    db: Session = Depends(get_db),
):
    get_teacher_course(course_id, user, db)

    students = db.scalars(
        select(User)
        .join(
            Enrollment,
            Enrollment.student_id == User.id,
        )
        .where(Enrollment.course_id == course_id)
        .order_by(User.full_name, User.id)
    ).all()

    return students