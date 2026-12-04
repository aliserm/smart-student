import argparse

from sqlalchemy import delete, select

from app.database import SessionLocal
from app.models.user import User, UserSession


def main():
    parser = argparse.ArgumentParser(
        description="Бар аккаунтқа оқытушы рөлін беру"
    )
    parser.add_argument("email")
    args = parser.parse_args()

    email = args.email.strip().lower()

    with SessionLocal() as db:
        user = db.scalar(
            select(User).where(User.email == email)
        )

        if user is None:
            raise SystemExit(
                "Аккаунт табылмады. Алдымен сайтта тіркеліңіз."
            )

        if user.role == "teacher":
            print("Бұл аккаунтта оқытушы рөлі бар.")
            return

        if user.role != "student":
            raise SystemExit(
                "Бұл команданы тек студент аккаунтына қолдануға болады."
            )

        user.role = "teacher"

        # Рөл өзгергеннен кейін қайта кіру қажет.
        db.execute(
            delete(UserSession).where(
                UserSession.user_id == user.id
            )
        )

        db.commit()

        print("Оқытушы рөлі берілді. Аккаунтқа қайта кіріңіз.")


if __name__ == "__main__":
    main()