from typing import Literal

from pydantic import AwareDatetime, BaseModel


class ComponentScore(BaseModel):
    key: str
    label: str
    base_weight: int
    effective_weight: float
    score: float | None


class GradeEvidence(BaseModel):
    course_id: int
    title: str
    average_score: float
    graded_count: int


class CareerRecommendation(BaseModel):
    rank: int
    id: str
    title: str
    description: str
    match_index: float
    data_coverage: int

    components: list[ComponentScore]
    reasons: list[str]

    matched_interests: list[str]
    matched_skills: list[str]
    skills_to_learn: list[str]

    grade_evidence: list[GradeEvidence]
    next_steps: list[str]


class CareerResponse(BaseModel):
    method_version: str
    generated_at: AwareDatetime
    status: Literal["ready", "needs_data"]
    missing_inputs: list[str]
    notes: list[str]
    recommendations: list[CareerRecommendation]