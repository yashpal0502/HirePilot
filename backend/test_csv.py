import pandas as pd
from pathlib import Path

from app.services.csv_cleaning_service import clean_candidate_dataframe

BASE_DIR = Path(__file__).resolve().parent
CSV_PATH = BASE_DIR / "data" / "sample_candidates.csv"

df = pd.read_csv(CSV_PATH)

print("\nOriginal Data:")
print(df)

cleaned_df = clean_candidate_dataframe(df)

print("\nCleaned Data:")
print(cleaned_df.to_string())

print("\nCleaned Skills:")
for skills in cleaned_df["skills"]:
    print(skills)

print("\nData Types:")
print(cleaned_df.dtypes)
