import pandas as pd
import re

EMAIL_PATTERN = r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$"

VALID_STAGES = {
    "applied",
    "screening",
    "interview",
    "technical_interview",
    "hr_interview",
    "selected",
    "rejected",
}


def validate_candidate(row):

    errors = []

    # 1. Validate full name
    name = row.get("full_name")

    if pd.isna(name) or not str(name).strip():
        errors.append("Full name is required.")

    elif len(str(name).strip()) < 2:
        errors.append("Full name must contain at least 2 characters.")

    # 2. Validate email
    email = row.get("email")

    if pd.isna(email) or not str(email).strip():
        errors.append("Email is required.")

    elif not re.match(EMAIL_PATTERN, str(email)):
        errors.append("Invalid email format.")

    # 3. Validate phone
    phone = row.get("phone")

    if not pd.isna(phone) and str(phone).strip():

        digits = re.sub(r"\D", "", str(phone))

        if not 7 <= len(digits) <= 15:
            errors.append("Phone must contain 7 to 15 digits.")

    # 4. Validate experience
    experience = row.get("experience")

    if pd.isna(experience):
        errors.append("Experience is required.")

    else:
        try:
            if float(experience) < 0:
                errors.append("Experience cannot be negative.")

        except (ValueError, TypeError):
            errors.append("Experience must be numeric.")

    # 5. Validate skills
    skills = row.get("skills")

    if not isinstance(skills, list):
        errors.append("Skills must be a list.")

    # 6. Validate current stage
    stage = row.get("current_stage")

    if pd.isna(stage) or stage not in VALID_STAGES:
        errors.append("Invalid hiring stage.")

    # 7. Validate notice period
    notice_period = row.get("notice_period_days")

    if not pd.isna(notice_period):

        try:
            value = float(notice_period)

            if value < 0 or not value.is_integer():
                errors.append("Notice period must be a non-negative whole number.")

        except (ValueError, TypeError):
            errors.append("Notice period must be numeric.")

    return errors


def validate_candidate_dataframe(df):

    df = df.copy()

    validation_results = df.apply(validate_candidate, axis=1)

    df["errors"] = validation_results

    df["is_valid"] = df["errors"].apply(lambda errors: len(errors) == 0)

    return df
