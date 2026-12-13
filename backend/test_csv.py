import pandas as pd
from pathlib import Path

from app.services.csv_cleaning_service import clean_candidate_dataframe

from app.services.csv_validation_service import validate_candidate_dataframe

from app.services.csv_duplicate_service import (
    detect_csv_duplicates,
    detect_database_duplicates,
)

BASE_DIR = Path(__file__).resolve().parent

CSV_PATH = BASE_DIR / "data" / "sample_candidates.csv"

# Read CSV
df = pd.read_csv(CSV_PATH)

# Clean
df = clean_candidate_dataframe(df)

# Validate
df = validate_candidate_dataframe(df)

# Detect CSV duplicates
df = detect_csv_duplicates(df)

# Temporary database emails for testing
existing_emails = {"rahul@gmail.com", "existing@gmail.com"}

# Detect database duplicates
df = detect_database_duplicates(df, existing_emails)

print("\nFinal Candidate Import Analysis\n")

for _, row in df.iterrows():

    print("Candidate:", row["full_name"])
    print("Email:", row["email"])
    print("Valid:", row["is_valid"])
    print("CSV Duplicate:", row["is_duplicate"])
    print("Database Duplicate:", row["database_duplicate"])
    print("Errors:", row["errors"])

    print("-" * 50)


print("\nImport Summary")

print("Total:", len(df))
print("Valid:", df["is_valid"].sum())
print("Invalid:", (~df["is_valid"]).sum())
print("CSV Duplicates:", df["is_duplicate"].sum())
print("Database Duplicates:", df["database_duplicate"].sum())
