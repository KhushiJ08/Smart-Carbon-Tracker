import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

from pathlib import Path
from sklearn.ensemble import RandomForestRegressor

BASE_DIR = Path(__file__).resolve().parent

DATA_FILE = BASE_DIR / "datasets" / "processed" / "daily_energy_quality.csv"

OUTPUT_DIR = BASE_DIR / "datasets" / "processed" / "forecast_results"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(DATA_FILE, parse_dates=["date"])
df = df.sort_values("date").reset_index(drop=True)

df["day_of_week"] = df["date"].dt.day_of_week
df["month"] = df["date"].dt.month
df["day_of_year"] = df["date"].dt.day_of_year

df["lag_1"] = df["daily_energy_kwh"].shift(1)
df["lag_7"] = df["daily_energy_kwh"].shift(7)
df["lag_14"] = df["daily_energy_kwh"].shift(14)

df["rolling_mean_7"] = (
    df["daily_energy_kwh"].shift(1).rolling(7).mean()
)

df = df.dropna().reset_index(drop=True)

features = [
    "day_of_week",
    "month",
    "day_of_year",
    "lag_1",
    "lag_7",
    "lag_14",
    "rolling_mean_7"
]

X = df[features]
y = df["daily_energy_kwh"]

model = RandomForestRegressor(
    n_estimators=200,
    max_depth=10,
    min_samples_split=5,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=-1
)

model.fit(X, y)

history = list(y.values)

last_date = df["date"].iloc[-1]

forecast_results = []

for i in range(1, 8):

    forecast_date = last_date + pd.Timedelta(days=i)

    day_of_week = forecast_date.day_of_week
    month = forecast_date.month
    day_of_year = forecast_date.day_of_year

    lag_1 = history[-1]
    lag_7 = history[-7]
    lag_14 = history[-14]

    rolling_mean_7 = np.mean(history[-7:])

    input_data = pd.DataFrame([{
        "day_of_week": day_of_week,
        "month": month,
        "day_of_year": day_of_year,
        "lag_1": lag_1,
        "lag_7": lag_7,
        "lag_14": lag_14,
        "rolling_mean_7": rolling_mean_7
    }])

    prediction = model.predict(input_data)[0]

    prediction = max(prediction, 0)

    history.append(prediction)

    forecast_results.append({
        "date": forecast_date,
        "predicted_energy_kwh": prediction
    })

forecast_df = pd.DataFrame(forecast_results)

forecast_df.to_csv(
    OUTPUT_DIR / "next_7_days_forecast.csv",
    index=False
)

print("\n7-DAY ELECTRICITY CONSUMPTION FORECAST")
print("---------------------------------------")

print(forecast_df.to_string(index=False))

print("\nPredicted weekly consumption:",
      round(forecast_df["predicted_energy_kwh"].sum(), 2),
      "kWh")

print("Average daily consumption:",
      round(forecast_df["predicted_energy_kwh"].mean(), 2),
      "kWh")

plt.figure(figsize=(12, 5))

plt.plot(
    forecast_df["date"],
    forecast_df["predicted_energy_kwh"],
    marker="o",
    label="Predicted Consumption"
)

plt.title("Next 7 Days Electricity Consumption Forecast")
plt.xlabel("Date")
plt.ylabel("Energy Consumption (kWh)")
plt.legend()
plt.xticks(rotation=45)
plt.tight_layout()

plt.savefig(OUTPUT_DIR / "weekly_forecast.png")

plt.close()

print("\nForecast graph saved.")
print("Results saved in:", OUTPUT_DIR)
print("\nFORECAST COMPLETED SUCCESSFULLY")
