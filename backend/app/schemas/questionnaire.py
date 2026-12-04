from typing import Literal

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    StrictInt,
    model_validator,
)

from app.services.questionnaire import QUESTIONS


class AnswerInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    question_id: StrictInt
    value: StrictInt = Field(ge=1, le=5)


class QuestionnaireInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    version: Literal["interest-v1"]

    answers: list[AnswerInput] = Field(
        min_length=18,
        max_length=18,
    )

    @model_validator(mode="after")
    def validate_questions(self):
        expected = {question["id"] for question in QUESTIONS}
        received = [answer.question_id for answer in self.answers]

        if (
            set(received) != expected
            or len(received) != len(set(received))
        ):
            raise ValueError(
                "Барлық 18 сұраққа бір реттен жауап беру қажет"
            )

        return self


class CategoryScore(BaseModel):
    category: str
    name: str
    raw_score: int
    max_score: int
    interest_index: float


class QuestionnaireOutput(BaseModel):
    version: str
    completed_at: AwareDatetime
    answers: list[AnswerInput]
    scores: list[CategoryScore]
    leading_categories: list[str]