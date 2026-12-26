import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

INPUT_FILE = (
    BASE_DIR / "datasets" / "processed" /
    "forecast_results" / "next_7_days_forecast.csv"
)

OUTPUT_DIR = BASE_DIR / "datasets" / "processed" / "forecast_results"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(INPUT_FILE, parse_dates=["date"])

emission_factors = {
    2006: 77,
    2007: 80,
    2008: 76,
    2009: 76,
    2010: 79
}

df["year"] = df["date"].dt.year

df["emission_factor_g_per_kwh"] = df["year"].map(emission_factors)

if df["emission_factor_g_per_kwh"].isna().any():
    raise ValueError("Emission factor missing for one or more forecast years.")

df["predicted_emissions_kg"] = (
    df["predicted_energy_kwh"] *
    df["emission_factor_g_per_kwh"] / 1000
)

df.to_csv(
    OUTPUT_DIR / "weekly_carbon_forecast.csv",
    index=False
)

print("\nWEEKLY CARBON EMISSION FORECAST")
print("--------------------------------")

print(df[[
    "date",
    "predicted_energy_kwh",
    "emission_factor_g_per_kwh",
    "predicted_emissions_kg"
]].to_string(index=False))

print("\nTotal predicted electricity:",
      round(df["predicted_energy_kwh"].sum(), 2), "kWh")

print("Total estimated emissions:",
      round(df["predicted_emissions_kg"].sum(), 3), "kg CO2e")

print("\nAverage daily emissions:",
      round(df["predicted_emissions_kg"].mean(), 3), "kg CO2e")

print("\nCarbon conversion completed successfully.")