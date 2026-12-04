import hashlib
import time

from fastapi import Depends, HTTPException, Request
from pwdlib import PasswordHash
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User, UserSession


COOKIE_NAME = "smart_student_session"
SESSION_SECONDS = 7 * 24 * 60 * 60

password_hasher = PasswordHash.recommended()

# Email табылмаған кезде де хешті тексеру орындалады.
DUMMY_PASSWORD_HASH = password_hasher.hash(
    "dummy-password-for-timing-check"
)


def hash_password(password: str) -> str:
    return password_hasher.hash(password)


def verify_password(password: str, stored_hash: str) -> bool:
    return password_hasher.verify(password, stored_hash)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def get_current_user(
    request: Request,
    db: Session = Depends(get_db),
) -> User:
    token = request.cookies.get(COOKIE_NAME)

    if not token:
        raise HTTPException(
            status_code=401,
            detail="Алдымен аккаунтқа кіріңіз",
        )

    session = db.get(UserSession, hash_token(token))

    if session is None or session.expires_at <= int(time.time()):
        raise HTTPException(
            status_code=401,
            detail="Сессия аяқталды. Қайта кіріңіз",
        )

    user = db.get(User, session.user_id)

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Пайдаланушы табылмады",
        )

    return user


def require_roles(*allowed_roles: str):
    def check_role(
        user: User = Depends(get_current_user),
    ) -> User:
        if user.role not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail="Бұл әрекетке рұқсатыңыз жоқ",
            )
        return user

    return check_role