import re
import unicodedata

from app.services.career_catalog import (
    INTERESTS,
    LABELS,
    SKILLS,
    WEIGHTS,
)


def normalize(value: str) -> str:
    text = unicodedata.normalize("NFKC", value).casefold()
    return " ".join(text.split())


def has_alias(text: str, aliases: list[str]) -> bool:
    normalized = normalize(text)

    return any(
        re.search(
            r"(?<!\w)" + re.escape(normalize(alias)) + r"(?!\w)",
            normalized,
        )
        is not None
        for alias in aliases
    )


def matched_groups(
    values: list[str],
    group_ids: list[str],
    dictionary: dict,
) -> list[str]:
    return [
        group_id
        for group_id in group_ids
        if any(
            has_alias(value, dictionary[group_id]["aliases"])
            for value in values
        )
    ]


def evaluate_career(
    career: dict,
    profile: dict,
    survey: dict[str, float] | None,
    grades: list[dict],
) -> dict:
    interests = profile.get("interests") or []
    skills = profile.get("skills") or []
    program = profile.get("study_program") or ""
    goal = profile.get("goal") or ""

    matched_interests = matched_groups(
        interests,
        career["interests"],
        INTERESTS,
    )

    matched_skills = matched_groups(
        skills,
        career["skills"],
        SKILLS,
    )

    missing_skills = [
        skill_id
        for skill_id in career["skills"]
        if skill_id not in matched_skills
    ]

    related_grades = [
        item
        for item in grades
        if has_alias(item["title"], career["course_terms"])
    ]

    survey_score = None

    if survey is not None:
        survey_score = sum(
            survey[category] * weight
            for category, weight in career["survey"].items()
        )

    interest_score = (
        len(matched_interests) / len(career["interests"]) * 100
        if interests
        else None
    )

    skill_score = (
        len(matched_skills) / len(career["skills"]) * 100
        if skills
        else None
    )

    # Алдымен әр пәннің орташа балы алынады.
    # Қатысты пәндер бұл жерде тең салмақпен есептеледі.
    grade_score = (
        sum(item["average_score"] for item in related_grades)
        / len(related_grades)
        if related_grades
        else None
    )

    education_score = (
        100.0 if has_alias(program, career["education_terms"]) else 0.0
    ) if program.strip() else None

    goal_aliases = list(career["goal_terms"])

    for group_id in career["interests"]:
        goal_aliases.extend(INTERESTS[group_id]["aliases"])

    goal_score = (
        100.0 if has_alias(goal, goal_aliases) else 0.0
    ) if goal.strip() else None

    values = {
        "survey": survey_score,
        "interests": interest_score,
        "skills": skill_score,
        "grades": grade_score,
        "education": education_score,
        "goal": goal_score,
    }

    available_weight = sum(
        WEIGHTS[key]
        for key, value in values.items()
        if value is not None
    )

    weighted_sum = sum(
        value * WEIGHTS[key]
        for key, value in values.items()
        if value is not None
    )

    match_index = (
        round(weighted_sum / available_weight, 1)
        if available_weight
        else 0.0
    )

    components = [
        {
            "key": key,
            "label": LABELS[key],
            "base_weight": WEIGHTS[key],
            "effective_weight": round(
                WEIGHTS[key] / available_weight * 100,
                1,
            ) if value is not None and available_weight else 0.0,
            "score": round(value, 1) if value is not None else None,
        }
        for key, value in values.items()
    ]

    reasons = []

    if survey_score is not None:
        reasons.append(
            f"Бағытқа қатысты сауалнама көрсеткіші: {survey_score:.1f}/100."
        )

    if matched_interests:
        names = [
            INTERESTS[item]["name"]
            for item in matched_interests
        ]
        reasons.append(
            "Профильдегі сәйкес қызығушылықтар: " + ", ".join(names) + "."
        )

    if matched_skills:
        names = [SKILLS[item]["name"] for item in matched_skills]
        reasons.append(
            "Көрсетілген сәйкес дағдылар: " + ", ".join(names) + "."
        )

    if related_grades:
        reasons.append(
            f"Қатысты {len(related_grades)} пәннің орташа көрсеткіші: "
            f"{grade_score:.1f}/100."
        )

    if education_score == 100:
        reasons.append("Оқу бағыты каталогтағы кілтсөздермен сәйкес келді.")

    if goal_score == 100:
        reasons.append("Жеке мақсатта осы бағытқа қатысты сөздер бар.")

    steps = [
        f"{SKILLS[item]['name']} бойынша бастапқы жаттығулар орындау."
        for item in missing_skills[:2]
    ]
    steps.append(career["project"])

    return {
        "id": career["id"],
        "title": career["title"],
        "description": career["description"],
        "match_index": match_index,
        "data_coverage": available_weight,
        "components": components,
        "reasons": reasons,
        "matched_interests": [
            INTERESTS[item]["name"]
            for item in matched_interests
        ],
        "matched_skills": [
            SKILLS[item]["name"]
            for item in matched_skills
        ],
        "skills_to_learn": [
            SKILLS[item]["name"]
            for item in missing_skills
        ],
        "grade_evidence": related_grades,
        "next_steps": steps,
    }