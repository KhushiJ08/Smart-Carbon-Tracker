import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "datasets"

DATA_PATH = DATA_DIR / "daily_emissions_sample.csv"

if not DATA_PATH.exists():
    raise FileNotFoundError(
        "Dataset not found. Run ai/forecasting.py first."
    )

df = pd.read_csv(DATA_PATH)

df["date"] = pd.to_datetime(df["date"])
df = df.sort_values("date")

window_size = 7

average_emission = df["emission"].tail(window_size).mean()

last_date = df["date"].max()

forecast_dates = pd.date_range(
    start=last_date + pd.Timedelta(days=1),
    periods=7,
    freq="D"
)

forecast = pd.DataFrame({
    "date": forecast_dates,
    "predicted_emission": [round(average_emission, 2)] * 7
})

print("\nLast 7 Days Average Emission:")
print(round(average_emission, 2), "kg CO2")

print("\nNext 7 Days Forecast:")
print(forecast.to_string(index=False))

forecast.to_csv(
    DATA_DIR / "moving_average_forecast.csv",
    index=False
)

plt.figure(figsize=(10, 5))

plt.plot(
    df["date"].tail(14),
    df["emission"].tail(14),
    label="Historical Emissions"
)

plt.plot(
    forecast["date"],
    forecast["predicted_emission"],
    marker="o",
    linestyle="--",
    label="7-Day Forecast"
)

plt.xlabel("Date")
plt.ylabel("Emission (kg CO2)")
plt.title("7-Day Carbon Emission Forecast - Moving Average")
plt.legend()
plt.xticks(rotation=45)
plt.tight_layout()

plt.savefig(DATA_DIR / "moving_average_plot.png")

print("\nForecast CSV and graph saved successfully.")

plt.show()