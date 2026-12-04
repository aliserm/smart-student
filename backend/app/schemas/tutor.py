from typing import Literal

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    StrictInt,
    field_validator,
)


class ChatCreate(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    title: str = Field(
        default="Жаңа әңгіме",
        min_length=2,
        max_length=150,
    )

    assignment_id: StrictInt | None = Field(
        default=None,
        ge=1,
    )

    consent: Literal[True]


class MessageInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    content: str = Field(min_length=1, max_length=3000)

    @field_validator("content")
    @classmethod
    def validate_content(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Хабарлама бос болмауы керек")
        return value


class ChatOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    assignment_id: int | None
    created_at: AwareDatetime
    updated_at: AwareDatetime
    turn_count: int


class MessageOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    chat_id: int
    role: Literal["user", "assistant"]
    content: str
    created_at: AwareDatetime


class ChatDetailOutput(BaseModel):
    chat: ChatOutput
    messages: list[MessageOutput]


class TurnOutput(BaseModel):
    chat: ChatOutput
    user_message: MessageOutput
    assistant_message: MessageOutput