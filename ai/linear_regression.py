import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error
from sklearn.model_selection import train_test_split
import numpy as np

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "datasets"

df = pd.read_csv(DATA_DIR / "daily_emissions_sample.csv")

df["date"] = pd.to_datetime(df["date"])
df = df.sort_values("date").reset_index(drop=True)

df["day_number"] = np.arange(len(df))

X = df[["day_number"]]
y = df["emission"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, shuffle=False
)

model = LinearRegression()
model.fit(X_train, y_train)

test_predictions = model.predict(X_test)

mae = mean_absolute_error(y_test, test_predictions)
rmse = np.sqrt(mean_squared_error(y_test, test_predictions))

print("\nLinear Regression Model Evaluation")
print("----------------------------------")
print("Mean Absolute Error:", round(mae, 2), "kg CO2")
print("Root Mean Squared Error:", round(rmse, 2), "kg CO2")

future_days = np.arange(len(df), len(df) + 7)

future_dates = pd.date_range(
    start=df["date"].max() + pd.Timedelta(days=1),
    periods=7,
    freq="D"
)

future_predictions = model.predict(
    pd.DataFrame({"day_number": future_days})
)

forecast = pd.DataFrame({
    "date": future_dates,
    "predicted_emission": future_predictions.round(2)
})

print("\nNext 7 Days Carbon Emission Forecast")
print(forecast.to_string(index=False))

forecast.to_csv(
    DATA_DIR / "linear_regression_forecast.csv",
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
    label="Linear Regression Forecast"
)

plt.xlabel("Date")
plt.ylabel("Emission (kg CO2)")
plt.title("7-Day Carbon Emission Forecast - Linear Regression")
plt.legend()
plt.xticks(rotation=45)
plt.tight_layout()

plt.savefig(DATA_DIR / "linear_regression_plot.png")

print("\nForecast CSV and graph saved successfully.")

plt.show()