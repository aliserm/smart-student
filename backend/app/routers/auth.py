import secrets
import time

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import (
    COOKIE_NAME,
    DUMMY_PASSWORD_HASH,
    SESSION_SECONDS,
    get_current_user,
    hash_password,
    hash_token,
    verify_password,
)
from app.database import get_db
from app.models.user import User, UserSession
from app.schemas.auth import LoginInput, RegisterInput, UserOutput


router = APIRouter(
    prefix="/api/auth",
    tags=["Авторизация"],
)


@router.post(
    "/register",
    response_model=UserOutput,
    status_code=201,
)
def register(
    data: RegisterInput,
    db: Session = Depends(get_db),
):
    existing_user = db.scalar(
        select(User).where(User.email == data.email)
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Бұл email арқылы аккаунт тіркелген",
        )

    user = User(
        full_name=data.full_name,
        email=data.email,
        password_hash=hash_password(data.password),
        role="student",
    )

    db.add(user)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Бұл email арқылы аккаунт тіркелген",
        )

    db.refresh(user)
    return user


@router.post("/login", response_model=UserOutput)
def login(
    data: LoginInput,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    user = db.scalar(
        select(User).where(User.email == data.email)
    )

    stored_hash = (
        user.password_hash if user else DUMMY_PASSWORD_HASH
    )

    password_correct = verify_password(
        data.password,
        stored_hash,
    )

    if user is None or not password_correct:
        raise HTTPException(
            status_code=401,
            detail="Email немесе құпиясөз қате",
        )

    now = int(time.time())

    # Мерзімі өткен сессияларды тазалау.
    db.execute(
        delete(UserSession).where(
            UserSession.expires_at <= now
        )
    )

    # Осы браузердегі алдыңғы сессияны ауыстыру.
    previous_token = request.cookies.get(COOKIE_NAME)

    if previous_token:
        db.execute(
            delete(UserSession).where(
                UserSession.token_hash == hash_token(previous_token)
            )
        )

    token = secrets.token_urlsafe(32)

    session = UserSession(
        token_hash=hash_token(token),
        user_id=user.id,
        expires_at=now + SESSION_SECONDS,
    )

    db.add(session)
    db.commit()

    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        max_age=SESSION_SECONDS,
        httponly=True,
        samesite="lax",
        secure=request.url.scheme == "https", # Қазіргі localhost HTTP ортасы үшін.
        path="/",
    )

    return user


@router.get("/me", response_model=UserOutput)
def me(
    user: User = Depends(get_current_user),
):
    return user


@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    token = request.cookies.get(COOKIE_NAME)

    if token:
        db.execute(
            delete(UserSession).where(
                UserSession.token_hash == hash_token(token)
            )
        )
        db.commit()

    response.delete_cookie(
        key=COOKIE_NAME,
        path="/",
        httponly=True,
        samesite="lax",
    )

    return {"message": "Аккаунттан шықтыңыз"}