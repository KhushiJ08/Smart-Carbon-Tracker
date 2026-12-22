import numpy as np
import pandas as pd
from pathlib import Path

np.random.seed(42)

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "datasets"

DATA_DIR.mkdir(parents=True, exist_ok=True)

dates = pd.date_range(
    start="2026-10-01",
    periods=60,
    freq="D"
)

daily_emissions = []

for i, date in enumerate(dates):
    emission = (
        25
        + 5 * np.sin(i / 5)
        + np.random.normal(0, 2)
    )

    daily_emissions.append({
        "date": date,
        "emission": round(max(emission, 0), 2)
    })

df = pd.DataFrame(daily_emissions)

output_path = DATA_DIR / "daily_emissions_sample.csv"
df.to_csv(output_path, index=False)

print("Forecasting dataset created successfully!")
print(df.head())
print("\nTotal records:", len(df))
print("\nSaved at:", output_path)