from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class CourseInput(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    title: str = Field(min_length=2, max_length=150)
    description: str = Field(default="", max_length=1500)


class JoinCourseInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    join_code: str = Field(pattern=r"^[A-F0-9]{12}$")

    @field_validator("join_code", mode="before")
    @classmethod
    def normalize_code(cls, value):
        if isinstance(value, str):
            return value.strip().upper()
        return value


class CourseOutput(BaseModel):
    id: int
    title: str
    description: str
    teacher_id: int
    teacher_name: str


class TeacherCourseOutput(CourseOutput):
    join_code: str


class CourseStudentOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str