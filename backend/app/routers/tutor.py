import secrets
import time

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_, select, update
from sqlalchemy.orm import Session

from app.core.course_access import get_student_course
from app.core.security import require_roles
from app.database import get_db
from app.models.assignment import Assignment
from app.models.tutor import TutorChat, TutorMessage, utc_now
from app.models.user import User
from app.schemas.tutor import (
    ChatCreate,
    ChatDetailOutput,
    ChatOutput,
    MessageInput,
    TurnOutput,
)
from app.services.tutor import generate_tutor_reply


router = APIRouter(
    prefix="/api/tutor",
    tags=["AI тәлімгер"],
)

MAX_TURNS = 40


def get_owned_chat(
    chat_id: int,
    user: User,
    db: Session,
) -> TutorChat:
    chat = db.get(TutorChat, chat_id)

    if chat is None or chat.student_id != user.id:
        raise HTTPException(
            status_code=404,
            detail="Әңгіме табылмады",
        )

    if chat.assignment_id is not None:
        assignment = db.get(Assignment, chat.assignment_id)

        if assignment is None:
            raise HTTPException(
                status_code=404,
                detail="Тапсырма табылмады",
            )

        get_student_course(assignment.course_id, user, db)

    return chat


@router.post(
    "/chats",
    response_model=ChatOutput,
    status_code=201,
)
def create_chat(
    data: ChatCreate,
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    title = data.title

    if data.assignment_id is not None:
        assignment = db.get(Assignment, data.assignment_id)

        if assignment is None:
            raise HTTPException(
                status_code=404,
                detail="Тапсырма табылмады",
            )

        get_student_course(assignment.course_id, user, db)
        title = assignment.title

    chat = TutorChat(
        student_id=user.id,
        assignment_id=data.assignment_id,
        title=title,
        consented_at=utc_now(),
    )

    db.add(chat)
    db.commit()
    db.refresh(chat)

    return chat


@router.get(
    "/chats",
    response_model=list[ChatOutput],
)
def my_chats(
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    return db.scalars(
        select(TutorChat)
        .where(TutorChat.student_id == user.id)
        .order_by(
            TutorChat.updated_at.desc(),
            TutorChat.id.desc(),
        )
        .limit(100)
    ).all()


@router.get(
    "/chats/{chat_id}",
    response_model=ChatDetailOutput,
)
def chat_details(
    chat_id: int,
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    chat = get_owned_chat(chat_id, user, db)

    messages = db.scalars(
        select(TutorMessage)
        .where(TutorMessage.chat_id == chat.id)
        .order_by(TutorMessage.id)
    ).all()

    return {
        "chat": chat,
        "messages": messages,
    }


@router.post(
    "/chats/{chat_id}/messages",
    response_model=TurnOutput,
)
def send_message(
    chat_id: int,
    data: MessageInput,
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    chat = get_owned_chat(chat_id, user, db)

    if chat.turn_count >= MAX_TURNS:
        raise HTTPException(
            status_code=409,
            detail="Бұл диалогтың шегіне жеттіңіз. Жаңа әңгіме ашыңыз.",
        )

    assignment_context = None

    if chat.assignment_id is not None:
        assignment = db.get(Assignment, chat.assignment_id)

        assignment_context = {
            "title": assignment.title,
            "description": assignment.description,
        }

    token = secrets.token_hex(16)
    now = int(time.time())

    # Бір чатта бір уақытта бір ғана жауап жасалады.
    result = db.execute(
        update(TutorChat)
        .where(
            TutorChat.id == chat.id,
            TutorChat.student_id == user.id,
            TutorChat.turn_count < MAX_TURNS,
            or_(
                TutorChat.lock_token.is_(None),
                TutorChat.locked_until <= now,
            ),
        )
        .values(
            lock_token=token,
            locked_until=now + 120,
        )
        .execution_options(synchronize_session=False)
    )

    if result.rowcount == 0:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Алдыңғы сұрау өңделуде. Біраз күтіп қайталаңыз.",
        )

    db.commit()

    try:
        # Соңғы 6 сұрақ-жауап жұбы модельге жіберіледі.
        previous = db.scalars(
            select(TutorMessage)
            .where(TutorMessage.chat_id == chat.id)
            .order_by(TutorMessage.id.desc())
            .limit(12)
        ).all()

        history = [
            {
                "role": message.role,
                "content": message.content,
            }
            for message in reversed(previous)
        ]

        # Сыртқы API-ды күткенде DB транзакциясын ашық ұстамаймыз.
        db.commit()

        answer = generate_tutor_reply(
            history=history,
            question=data.content,
            assignment_context=assignment_context,
        )

        result = db.execute(
            update(TutorChat)
            .where(
                TutorChat.id == chat.id,
                TutorChat.lock_token == token,
                TutorChat.locked_until > int(time.time()),
            )
            .values(
                lock_token=None,
                locked_until=0,
                turn_count=TutorChat.turn_count + 1,
                updated_at=utc_now(),
            )
            .execution_options(synchronize_session=False)
        )

        if result.rowcount == 0:
            raise HTTPException(
                status_code=409,
                detail="Сұраудың өңдеу мерзімі аяқталды. Қайта жіберіңіз.",
            )

        user_message = TutorMessage(
            chat_id=chat.id,
            role="user",
            content=data.content,
        )

        assistant_message = TutorMessage(
            chat_id=chat.id,
            role="assistant",
            content=answer,
        )

        db.add_all([user_message, assistant_message])
        db.commit()
        db.refresh(chat)

        return {
            "chat": chat,
            "user_message": user_message,
            "assistant_message": assistant_message,
        }

    except Exception:
        db.rollback()

        db.execute(
            update(TutorChat)
            .where(
                TutorChat.id == chat.id,
                TutorChat.lock_token == token,
            )
            .values(
                lock_token=None,
                locked_until=0,
            )
            .execution_options(synchronize_session=False)
        )

        db.commit()
        raise