import pandas as pd
import json
from pathlib import Path
from datetime import date, timedelta

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "datasets"

history = pd.read_csv(DATA_DIR / "daily_emissions_sample.csv")
forecast = pd.read_csv(DATA_DIR / "moving_average_forecast.csv")

if history.empty or forecast.empty:
    raise ValueError("Insufficient data for forecasting")

previous_week = history.tail(7)
predicted_week = forecast.tail(7)

previous_total = float(previous_week["emission"].sum())
predicted_values = predicted_week["predicted_emission"].astype(float).tolist()

predicted_total = sum(predicted_values)
average_daily = predicted_total / len(predicted_values)

percentage_change = (
    ((predicted_total - previous_total) / previous_total) * 100
    if previous_total > 0 else 0
)

if percentage_change > 0:
    trend = "Increasing"
elif percentage_change < 0:
    trend = "Decreasing"
else:
    trend = "Stable"

start_date = date.today() + timedelta(days=1)

daily_forecast = []

for index, value in enumerate(predicted_values):
    forecast_date = start_date + timedelta(days=index)

    daily_forecast.append({
        "date": forecast_date.isoformat(),
        "predicted_emission": round(value, 2)
    })

result = {
    "success": True,
    "data_source": "sample_dataset_demo",
    "model": "Moving Average",
    "previous_week_emissions": round(previous_total, 2),
    "predicted_week_emissions": round(predicted_total, 2),
    "average_daily_predicted_emissions": round(average_daily, 2),
    "expected_change_percent": round(percentage_change, 2),
    "trend": trend,
    "daily_forecast": daily_forecast
}

print(json.dumps(result))