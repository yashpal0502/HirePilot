import pandas as pd
import re

VALID_STAGES = {
    "applied",
    "screening",
    "interview",
    "technical_interview",
    "hr_interview",
    "selected",
    "rejected",
}


def clean_candidate_name(value):
    if pd.isna(value):
        return None

    value = str(value).strip()

    # Remove unnecessary multiple spaces
    value = re.sub(r"\s+", " ", value)

    return value or None


def clean_email(value):
    if pd.isna(value):
        return None

    value = str(value).strip().lower()

    return value or None


def clean_phone(value):
    if pd.isna(value):
        return None

    value = str(value).strip()

    # Preserve digits and an optional leading +
    value = re.sub(r"[^\d+]", "", value)

    if not value:
        return None

    if "+" in value[1:]:
        return None

    return value


def clean_experience(value):
    if pd.isna(value):
        return None

    try:
        experience = float(value)

        if experience < 0:
            return None

        return experience

    except (ValueError, TypeError):
        return None


def clean_skills(value):
    if pd.isna(value):
        return []

    value = str(value).strip()

    if not value:
        return []

    skills = re.split(r"[;,]", value)

    return [skill.strip() for skill in skills if skill.strip()]


def clean_stage(value):
    if pd.isna(value):
        return "applied"

    stage = str(value).strip().lower()

    # Normalize spaces into underscores
    stage = re.sub(r"\s+", "_", stage)

    if stage not in VALID_STAGES:
        return None

    return stage


def clean_candidate_dataframe(df):

    df = df.copy()

    df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")

    df["full_name"] = df["full_name"].apply(clean_candidate_name)

    df["email"] = df["email"].apply(clean_email)

    df["phone"] = df["phone"].apply(clean_phone)

    df["experience"] = df["experience"].apply(clean_experience)

    df["skills"] = df["skills"].apply(clean_skills)

    df["current_stage"] = df["current_stage"].apply(clean_stage)

    if "notice_period_days" in df.columns:

        df["notice_period_days"] = pd.to_numeric(
            df["notice_period_days"], errors="coerce"
        )

    return df
