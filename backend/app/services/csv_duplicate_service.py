import pandas as pd


def detect_csv_duplicates(df):

    df = df.copy()

    # Normalize emails before comparison
    df["email"] = df["email"].astype("string").str.strip().str.lower()

    # Identify duplicate emails
    duplicate_mask = df["email"].notna() & df["email"].duplicated(keep="first")

    # Add duplicate information
    df["is_duplicate"] = duplicate_mask

    # Add error messages
    df["errors"] = df["errors"].apply(lambda errors: errors.copy())

    df.loc[duplicate_mask, "errors"] = df.loc[duplicate_mask, "errors"].apply(
        lambda errors: errors + ["Duplicate email within uploaded CSV."]
    )

    # Update validity
    df["is_valid"] = df["is_valid"] & ~df["is_duplicate"]

    return df


def detect_database_duplicates(df, existing_emails):

    df = df.copy()

    # Normalize existing database emails
    existing_emails = {email.strip().lower() for email in existing_emails if email}

    # Identify database duplicates
    database_duplicate_mask = df["email"].isin(existing_emails)

    df["database_duplicate"] = database_duplicate_mask

    # Add errors
    df.loc[database_duplicate_mask, "errors"] = df.loc[
        database_duplicate_mask, "errors"
    ].apply(
        lambda errors: errors
        + ["Candidate with this email already exists in HirePilot."]
    )

    # Update validity
    df["is_valid"] = df["is_valid"] & ~df["database_duplicate"]

    return df


def get_existing_candidate_emails(db, user_id):

    response = (
        db.table("candidates").select("email").eq("created_by", str(user_id)).execute()
    )

    existing_emails = {
        row["email"].strip().lower() for row in response.data if row.get("email")
    }

    return existing_emails
