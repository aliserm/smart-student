from contextlib import asynccontextmanager
from app.routers.profile import router as profile_router
from app.routers.courses import router as courses_router
from app.routers.assignments import router as assignments_router
from app.routers.tutor import router as tutor_router
from app.routers.questionnaire import router as questionnaire_router
from app.routers.career import router as career_router
from app.routers.study_plan import router as study_plan_router
from app.routers.admin import router as admin_router

import fcntl
import os

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.database import Base, engine
from app.models.user import User, UserSession
from app.routers.auth import router as auth_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Екі контейнер кестелерді бір уақытта құрмауы үшін.
    with open("/app/data/schema.lock", "a") as lock_file:
        fcntl.flock(lock_file.fileno(), fcntl.LOCK_EX)

        try:
            Base.metadata.create_all(bind=engine)
        finally:
            fcntl.flock(lock_file.fileno(), fcntl.LOCK_UN)

    yield

app = FastAPI(
    title="Smart Student API",
    description="AI тәлімгер және мансап навигаторы",
    version="0.2.0",
    lifespan=lifespan,
)

LOCAL_ORIGINS = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
}


@app.middleware("http")
async def check_request_origin(request: Request, call_next):
    if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
        origin = request.headers.get("origin")

        same_origin = (
            f"{request.url.scheme}://{request.url.netloc}"
        )

        if (
            origin is not None
            and origin not in LOCAL_ORIGINS
            and origin != same_origin
        ):
            return JSONResponse(
                status_code=403,
                content={"detail": "Сұрау көзіне рұқсат жоқ"},
            )

    response = await call_next(request)

    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"

    return response


app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(courses_router)
app.include_router(assignments_router)
app.include_router(tutor_router)
app.include_router(questionnaire_router)
app.include_router(career_router)
app.include_router(study_plan_router)
app.include_router(admin_router)

@app.get("/api/health", tags=["Жүйе"])
def health():
    return {
        "status": "ok",
        "message": "FastAPI серверімен байланыс орнатылды",
        "instance": os.getenv("APP_INSTANCE", "backend"),
    }