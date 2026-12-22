import pandas as pd
import numpy as np
from pathlib import Path
from datetime import date, timedelta

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "datasets"

history_path = DATA_DIR / "daily_emissions_sample.csv"
forecast_path = DATA_DIR / "moving_average_forecast.csv"

history_df = pd.read_csv(history_path)

history_df["emission"] = pd.to_numeric(
    history_df["emission"], errors="coerce"
)

history_df = history_df.dropna(subset=["emission"])

if len(history_df) < 2:
    raise ValueError("Not enough historical data for alert calculation.")

mean_emission = history_df["emission"].mean()
std_emission = history_df["emission"].std()

warning_threshold = mean_emission + std_emission
high_threshold = mean_emission + (2 * std_emission)

forecast_df = pd.read_csv(forecast_path)

if "predicted_emission" not in forecast_df.columns:
    raise ValueError("Forecast file does not contain predicted_emission.")

forecast_df["predicted_emission"] = pd.to_numeric(
    forecast_df["predicted_emission"], errors="coerce"
)

forecast_df = forecast_df.dropna(subset=["predicted_emission"]).head(7)

if len(forecast_df) != 7:
    raise ValueError("Forecast must contain seven valid predictions.")

start_date = date.today() + timedelta(days=1)

forecast_df["date"] = [
    (start_date + timedelta(days=i)).isoformat()
    for i in range(7)
]

def check_alert(emission):
    if emission >= high_threshold:
        return "High Emission Alert"
    elif emission >= warning_threshold:
        return "Warning"
    return "Normal"

forecast_df["alert"] = forecast_df["predicted_emission"].apply(
    check_alert
)

forecast_df["predicted_emission"] = forecast_df[
    "predicted_emission"
].round(2)

print("\n7-DAY EMISSION ALERT REPORT")
print("---------------------------")

print(f"Normal Average: {mean_emission:.2f} kg CO2")
print(f"Warning Threshold: {warning_threshold:.2f} kg CO2")
print(f"High Threshold: {high_threshold:.2f} kg CO2")

for _, row in forecast_df.iterrows():
    print(
        f"Date: {row['date']} | "
        f"Emission: {row['predicted_emission']} kg CO2 | "
        f"Status: {row['alert']}"
    )

forecast_df.to_csv(
    DATA_DIR / "emission_alerts.csv",
    index=False
)

print("\nEmission alert report saved successfully!")