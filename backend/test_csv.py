import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
CSV_PATH = BASE_DIR / "data" / "sample_candidates.csv"

df = pd.read_csv(CSV_PATH)

print(df)

print(df.head())

print(df.columns.tolist())

print(df.info())

print(df.shape)
