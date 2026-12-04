from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import and_, select, update
from sqlalchemy.dialects.sqlite import insert
from sqlalchemy.orm import Session

from app.core.course_access import (
    get_student_course,
    get_teacher_course,
)
from app.core.security import require_roles
from app.database import get_db
from app.models.assignment import Assignment, Submission
from app.models.user import User
from app.schemas.assignment import (
    AssignmentInput,
    AssignmentOutput,
    GradeInput,
    SubmissionInput,
    SubmissionOutput,
    TeacherSubmissionOutput,
)


router = APIRouter(
    prefix="/api",
    tags=["Тапсырмалар мен бағалар"],
)


def get_assignment(assignment_id: int, db: Session) -> Assignment:
    assignment = db.get(Assignment, assignment_id)

    if assignment is None:
        raise HTTPException(
            status_code=404,
            detail="Тапсырма табылмады",
        )

    return assignment


def check_course_access(
    course_id: int,
    user: User,
    db: Session,
):
    if user.role == "teacher":
        return get_teacher_course(course_id, user, db)

    return get_student_course(course_id, user, db)


def assignment_data(
    assignment: Assignment,
    submission: Submission | None = None,
) -> dict:
    return {
        "id": assignment.id,
        "course_id": assignment.course_id,
        "title": assignment.title,
        "description": assignment.description,
        "due_at": assignment.due_at,
        "my_submission": submission,
    }


@router.post(
    "/courses/{course_id}/assignments",
    response_model=AssignmentOutput,
    status_code=201,
)
def create_assignment(
    course_id: int,
    data: AssignmentInput,
    user: User = Depends(require_roles("teacher")),
    db: Session = Depends(get_db),
):
    get_teacher_course(course_id, user, db)

    deadline = (
        data.due_at.astimezone(timezone.utc).isoformat()
        if data.due_at is not None
        else None
    )

    assignment = Assignment(
        course_id=course_id,
        title=data.title,
        description=data.description,
        due_at=deadline,
    )

    db.add(assignment)
    db.commit()
    db.refresh(assignment)

    return assignment_data(assignment)


@router.get(
    "/courses/{course_id}/assignments",
    response_model=list[AssignmentOutput],
)
def course_assignments(
    course_id: int,
    user: User = Depends(require_roles("teacher", "student")),
    db: Session = Depends(get_db),
):
    check_course_access(course_id, user, db)

    rows = db.execute(
        select(Assignment, Submission)
        .outerjoin(
            Submission,
            and_(
                Submission.assignment_id == Assignment.id,
                Submission.student_id == user.id,
            ),
        )
        .where(Assignment.course_id == course_id)
        .order_by(Assignment.id.desc())
    ).all()

    return [
        assignment_data(assignment, submission)
        for assignment, submission in rows
    ]


@router.get(
    "/assignments/{assignment_id}",
    response_model=AssignmentOutput,
)
def assignment_details(
    assignment_id: int,
    user: User = Depends(require_roles("teacher", "student")),
    db: Session = Depends(get_db),
):
    assignment = get_assignment(assignment_id, db)
    check_course_access(assignment.course_id, user, db)

    submission = None

    if user.role == "student":
        submission = db.get(
            Submission,
            (assignment_id, user.id),
        )

    return assignment_data(assignment, submission)


@router.put(
    "/assignments/{assignment_id}/submission",
    response_model=SubmissionOutput,
)
def submit_assignment(
    assignment_id: int,
    data: SubmissionInput,
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    assignment = get_assignment(assignment_id, db)
    get_student_course(assignment.course_id, user, db)

    now = datetime.now(timezone.utc)

    is_late = (
        now > datetime.fromisoformat(assignment.due_at)
        if assignment.due_at is not None
        else False
    )

    statement = insert(Submission).values(
        assignment_id=assignment_id,
        student_id=user.id,
        content=data.content,
        submitted_at=now.isoformat(),
        revision=1,
        is_late=is_late,
        score=None,
        feedback="",
        graded_at=None,
    )

    # Бұрын тапсырған болса, тек бағаланбаған жауап жаңартылады.
    statement = statement.on_conflict_do_update(
        index_elements=[
            Submission.assignment_id,
            Submission.student_id,
        ],
        set_={
            "content": statement.excluded.content,
            "submitted_at": statement.excluded.submitted_at,
            "is_late": statement.excluded.is_late,
            "revision": Submission.revision + 1,
        },
        where=Submission.score.is_(None),
    )

    result = db.execute(statement)

    if result.rowcount == 0:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Бағаланған жауапты өзгертуге болмайды",
        )

    db.commit()

    return db.get(
        Submission,
        (assignment_id, user.id),
    )


@router.get(
    "/assignments/{assignment_id}/submissions",
    response_model=list[TeacherSubmissionOutput],
)
def assignment_submissions(
    assignment_id: int,
    user: User = Depends(require_roles("teacher")),
    db: Session = Depends(get_db),
):
    assignment = get_assignment(assignment_id, db)
    get_teacher_course(assignment.course_id, user, db)

    rows = db.execute(
        select(Submission, User.full_name)
        .join(
            User,
            User.id == Submission.student_id,
        )
        .where(Submission.assignment_id == assignment_id)
        .order_by(User.full_name, User.id)
    ).all()

    return [
        {
            **SubmissionOutput.model_validate(submission).model_dump(),
            "student_name": student_name,
        }
        for submission, student_name in rows
    ]


@router.put(
    "/assignments/{assignment_id}/submissions/{student_id}/grade",
    response_model=SubmissionOutput,
)
def grade_submission(
    assignment_id: int,
    student_id: int,
    data: GradeInput,
    user: User = Depends(require_roles("teacher")),
    db: Session = Depends(get_db),
):
    assignment = get_assignment(assignment_id, db)
    get_teacher_course(assignment.course_id, user, db)

    submission = db.get(
        Submission,
        (assignment_id, student_id),
    )

    if submission is None:
        raise HTTPException(
            status_code=404,
            detail="Студенттің жауабы табылмады",
        )

    statement = (
        update(Submission)
        .where(
            Submission.assignment_id == assignment_id,
            Submission.student_id == student_id,
            Submission.revision == data.revision,
        )
        .values(
            score=data.score,
            feedback=data.feedback,
            graded_at=datetime.now(timezone.utc).isoformat(),
        )
        .execution_options(synchronize_session=False)
    )

    result = db.execute(statement)

    if result.rowcount == 0:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Жауап жаңартылған. Қайта ашып, тексеріңіз.",
        )

    db.commit()
    db.refresh(submission)

    return submission