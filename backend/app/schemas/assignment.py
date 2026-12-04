from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    StrictInt,
    field_validator,
)


class AssignmentInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=2, max_length=150)
    description: str = Field(min_length=5, max_length=10000)
    due_at: AwareDatetime | None = None

    @field_validator("title", mode="before")
    @classmethod
    def clean_title(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Тапсырма сипаттамасы бос болмауы керек")
        return value


class SubmissionInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    content: str = Field(min_length=1, max_length=20000)

    @field_validator("content")
    @classmethod
    def validate_content(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Жауап бос болмауы керек")
        return value


class GradeInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    score: StrictInt = Field(ge=0, le=100)
    feedback: str = Field(default="", max_length=2000)
    revision: StrictInt = Field(ge=1)


class SubmissionOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    assignment_id: int
    student_id: int
    content: str
    submitted_at: AwareDatetime
    revision: int
    is_late: bool

    score: int | None
    feedback: str
    graded_at: AwareDatetime | None


class TeacherSubmissionOutput(SubmissionOutput):
    student_name: str


class AssignmentOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    course_id: int
    title: str
    description: str
    due_at: AwareDatetime | None

    my_submission: SubmissionOutput | None = None