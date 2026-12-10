from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.manage_role import promote_student
from app.core.security import require_roles
from app.database import get_db
from app.models.course import Course
from app.models.user import User
from app.routers.courses import course_data
from app.schemas.auth import UserOutput
from app.schemas.course import CourseInput, CourseOutput


router = APIRouter(
    prefix="/api/admin",
    tags=["Әкімші"],
    dependencies=[Depends(require_roles("admin"))],
)


@router.get("/users", response_model=list[UserOutput])
def list_users(db: Session = Depends(get_db)):
    return db.scalars(select(User).order_by(User.id)).all()


@router.post("/users/{user_id}/make-teacher", response_model=UserOutput)
def make_teacher(user_id: int, db: Session = Depends(get_db)):
    promoted = promote_student(db, user_id, "teacher")

    if promoted is not None:
        db.commit()
        return promoted

    user = db.get(User, user_id)

    if user is None:
        raise HTTPException(status_code=404, detail="Пайдаланушы табылмады.")

    if user.role != "teacher":
        raise HTTPException(
            status_code=409,
            detail="Оқытушы рөлін тек студент аккаунтына беруге болады.",
        )

    return user


@router.get("/courses", response_model=list[CourseOutput])
def list_courses(db: Session = Depends(get_db)):
    rows = db.execute(
        select(Course, User.full_name)
        .join(User, User.id == Course.teacher_id)
        .order_by(Course.id)
    ).all()

    return [course_data(course, teacher_name) for course, teacher_name in rows]


@router.put("/courses/{course_id}", response_model=CourseOutput)
def update_course(
    course_id: int,
    data: CourseInput,
    db: Session = Depends(get_db),
):
    course = db.scalar(
        update(Course)
        .where(Course.id == course_id)
        .values(title=data.title, description=data.description)
        .returning(Course)
    )

    if course is None:
        raise HTTPException(status_code=404, detail="Пән табылмады.")

    teacher_name = db.scalar(
        select(User.full_name).where(User.id == course.teacher_id)
    )

    if teacher_name is None:
        raise HTTPException(status_code=409, detail="Пәннің оқытушысы табылмады.")

    db.commit()
    return course_data(course, teacher_name)