from pydantic import BaseModel, ConfigDict, Field, StrictBool, computed_field


class StudyPlanCreate(BaseModel):
    career_id: str = Field(min_length=1, max_length=80)


class StudyPlanStepUpdate(BaseModel):
    completed: StrictBool


class StudyPlanStepOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    position: int
    text: str
    completed: bool


class StudyPlanOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    career_id: str
    career_title: str
    steps: list[StudyPlanStepOut]

    @computed_field
    @property
    def total_steps(self) -> int:
        return len(self.steps)

    @computed_field
    @property
    def completed_steps(self) -> int:
        return sum(step.completed for step in self.steps)

    @computed_field
    @property
    def progress_percent(self) -> int:
        if not self.steps:
            return 0

        return round(self.completed_steps / self.total_steps * 100)