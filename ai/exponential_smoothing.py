import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

from pathlib import Path
from statsmodels.tsa.holtwinters import ExponentialSmoothing
from sklearn.metrics import mean_absolute_error, mean_squared_error

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "datasets"

df = pd.read_csv(DATA_DIR / "daily_emissions_sample.csv")

df["date"] = pd.to_datetime(df["date"])
df = df.sort_values("date").reset_index(drop=True)

emissions = df["emission"]

split = int(len(df) * 0.8)

train = emissions.iloc[:split]
test = emissions.iloc[split:]

model = ExponentialSmoothing(
    train,
    trend="add",
    damped_trend=True,
    seasonal=None
)

fitted_model = model.fit()

test_predictions = fitted_model.forecast(len(test))

mae = mean_absolute_error(test, test_predictions)
rmse = np.sqrt(mean_squared_error(test, test_predictions))

print("\nEXPONENTIAL SMOOTHING MODEL EVALUATION")
print("--------------------------------------")
print("MAE:", round(mae, 2), "kg CO2")
print("RMSE:", round(rmse, 2), "kg CO2")

final_model = ExponentialSmoothing(
    emissions,
    trend="add",
    damped_trend=True,
    seasonal=None
)

final_fitted_model = final_model.fit()

future_predictions = final_fitted_model.forecast(7)

future_dates = pd.date_range(
    start=df["date"].max() + pd.Timedelta(days=1),
    periods=7,
    freq="D"
)

forecast = pd.DataFrame({
    "date": future_dates,
    "predicted_emission": np.maximum(
        future_predictions.values, 0
    ).round(2)
})

print("\nNEXT 7 DAYS FORECAST")
print(forecast.to_string(index=False))

forecast.to_csv(
    DATA_DIR / "exponential_smoothing_forecast.csv",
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
    label="Exponential Smoothing Forecast"
)

plt.xlabel("Date")
plt.ylabel("Emission (kg CO2)")
plt.title("7-Day Carbon Emission Forecast - Exponential Smoothing")
plt.legend()
plt.xticks(rotation=45)
plt.tight_layout()

plt.savefig(DATA_DIR / "exponential_smoothing_plot.png")

print("\nForecast CSV and graph saved successfully!")

plt.show()