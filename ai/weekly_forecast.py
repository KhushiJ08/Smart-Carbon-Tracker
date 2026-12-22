import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "datasets"

history = pd.read_csv(DATA_DIR / "daily_emissions_sample.csv")
forecast = pd.read_csv(DATA_DIR / "moving_average_forecast.csv")

history["date"] = pd.to_datetime(history["date"])
forecast["date"] = pd.to_datetime(forecast["date"])

previous_week = history.tail(7)
predicted_week = forecast.tail(7)

previous_total = previous_week["emission"].sum()
predicted_total = predicted_week["predicted_emission"].sum()

average_daily = predicted_week["predicted_emission"].mean()

if previous_total > 0:
    percentage_change = (
        (predicted_total - previous_total) / previous_total
    ) * 100
else:
    percentage_change = 0

print("\nWEEKLY CARBON EMISSION SUMMARY")
print("--------------------------------")

print("Previous Week Emissions:",
      round(previous_total, 2), "kg CO2")

print("Predicted Next Week Emissions:",
      round(predicted_total, 2), "kg CO2")

print("Average Daily Predicted Emissions:",
      round(average_daily, 2), "kg CO2")

print("Expected Change:",
      round(percentage_change, 2), "%")

if percentage_change > 0:
    print("Emission Trend: Increasing")
elif percentage_change < 0:
    print("Emission Trend: Decreasing")
else:
    print("Emission Trend: Stable")