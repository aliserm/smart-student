from typing import Annotated

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    StrictInt,
    StringConstraints,
    computed_field,
    field_validator,
)


ProfileTag = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        min_length=2,
        max_length=50,
    ),
]


class ProfileInput(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    institution: str = Field(max_length=150)
    study_program: str = Field(max_length=150)

    study_year: StrictInt | None = Field(
        ge=1,
        le=6,
    )

    interests: list[ProfileTag] = Field(max_length=15)
    skills: list[ProfileTag] = Field(max_length=15)

    goal: str = Field(max_length=1500)

    @field_validator("interests", "skills")
    @classmethod
    def remove_duplicates(cls, values: list[str]) -> list[str]:
        result = []
        seen = set()

        for value in values:
            key = value.casefold()

            if key not in seen:
                seen.add(key)
                result.append(value)

        return result


class ProfileOutput(ProfileInput):
    model_config = ConfigDict(
        from_attributes=True,
        extra="forbid",
        str_strip_whitespace=True,
    )

    user_id: int

    @computed_field
    @property
    def completion_percent(self) -> int:
        fields = [
            bool(self.institution),
            bool(self.study_program),
            self.study_year is not None,
            bool(self.interests),
            bool(self.skills),
            bool(self.goal),
        ]

        return round(sum(fields) / len(fields) * 100)