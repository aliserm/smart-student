import argparse
from typing import Literal

from sqlalchemy import delete, select, update
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.user import User, UserSession


def promote_student(
    db: Session,
    user_id: int,
    role: Literal["teacher", "admin"],
) -> User | None:
    user = db.scalar(
        update(User)
        .where(User.id == user_id, User.role == "student")
        .values(role=role)
        .returning(User)
    )

    if user is not None:
        db.execute(
            delete(UserSession).where(UserSession.user_id == user.id)
        )

    return user


def main():
    parser = argparse.ArgumentParser(
        description="Тіркелген студент аккаунтына оқытушы не әкімші рөлін беру",
    )
    parser.add_argument("role", choices=["teacher", "admin"])
    parser.add_argument("email")
    args = parser.parse_args()

    with SessionLocal() as db:
        email = args.email.strip().lower()
        user = db.scalar(select(User).where(User.email == email))

        if user is None:
            raise SystemExit("Аккаунт табылмады. Алдымен сайтта тіркеліңіз.")

        if user.role == args.role:
            print("Бұл аккаунтта көрсетілген рөл бар.")
            return

        if promote_student(db, user.id, args.role) is None:
            raise SystemExit("Рөлді тек студент аккаунтына беруге болады.")

        db.commit()
        print("Рөл берілді. Аккаунтқа қайта кіріңіз.")


if __name__ == "__main__":
    main()