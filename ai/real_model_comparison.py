import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

from pathlib import Path
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from statsmodels.tsa.holtwinters import ExponentialSmoothing

BASE_DIR = Path(__file__).resolve().parent

DATA_FILE = BASE_DIR / "datasets" / "processed" / "daily_energy_quality.csv"
OUTPUT_DIR = BASE_DIR / "datasets" / "processed" / "model_results"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(DATA_FILE, parse_dates=["date"])
df = df.sort_values("date").reset_index(drop=True)

data = df["daily_energy_kwh"].values

split_index = int(len(data) * 0.80)

train = data[:split_index]
test = data[split_index:]

print("\nREAL DATASET MODEL COMPARISON")
print("--------------------------------")
print("Total records:", len(data))
print("Training records:", len(train))
print("Testing records:", len(test))

results = []

predictions = pd.DataFrame({
    "date": df["date"].iloc[split_index:].values,
    "actual_energy_kwh": test
})


def evaluate_model(name, actual, predicted):
    mae = mean_absolute_error(actual, predicted)
    rmse = np.sqrt(mean_squared_error(actual, predicted))
    r2 = r2_score(actual, predicted)

    results.append({
        "Model": name,
        "MAE": mae,
        "RMSE": rmse,
        "R2": r2
    })

    print(f"\n{name}")
    print("MAE:", round(mae, 4))
    print("RMSE:", round(rmse, 4))
    print("R2:", round(r2, 4))


# Moving Average

moving_average_value = np.mean(train[-7:])

moving_average_predictions = np.full(
    len(test),
    moving_average_value
)

predictions["moving_average"] = moving_average_predictions

evaluate_model(
    "Moving Average",
    test,
    moving_average_predictions
)


# Linear Regression

X_train = np.arange(len(train)).reshape(-1, 1)
X_test = np.arange(len(train), len(data)).reshape(-1, 1)

linear_model = LinearRegression()
linear_model.fit(X_train, train)

linear_predictions = linear_model.predict(X_test)
linear_predictions = np.maximum(linear_predictions, 0)

predictions["linear_regression"] = linear_predictions

evaluate_model(
    "Linear Regression",
    test,
    linear_predictions
)


# Exponential Smoothing

try:
    exponential_model = ExponentialSmoothing(
        train,
        trend="add",
        seasonal="add",
        seasonal_periods=7,
        initialization_method="estimated"
    )

    fitted_model = exponential_model.fit(optimized=True)

    exponential_predictions = fitted_model.forecast(len(test))
    exponential_predictions = np.maximum(exponential_predictions, 0)

    predictions["exponential_smoothing"] = exponential_predictions

    evaluate_model(
        "Exponential Smoothing",
        test,
        exponential_predictions
    )

except Exception as error:
    print("\nExponential Smoothing failed:", error)


# Save results

results_df = pd.DataFrame(results)
results_df = results_df.sort_values("MAE")

results_df.to_csv(
    OUTPUT_DIR / "model_comparison.csv",
    index=False
)

predictions.to_csv(
    OUTPUT_DIR / "test_predictions.csv",
    index=False
)

print("\nMODEL COMPARISON TABLE")
print("--------------------------------")
print(results_df.to_string(index=False))

best_model = results_df.iloc[0]["Model"]

print("\nBest Performing Model:", best_model)


# Plot actual vs predicted values

plt.figure(figsize=(14, 6))

plt.plot(
    predictions["date"],
    predictions["actual_energy_kwh"],
    label="Actual Consumption"
)

for column in [
    "moving_average",
    "linear_regression",
    "exponential_smoothing"
]:
    if column in predictions.columns:
        plt.plot(
            predictions["date"],
            predictions[column],
            label=column.replace("_", " ").title()
        )

plt.title("Actual vs Predicted Daily Electricity Consumption")
plt.xlabel("Date")
plt.ylabel("Energy Consumption (kWh)")
plt.legend()
plt.xticks(rotation=45)
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "model_comparison.png"
)

plt.close()

print("\nModel comparison graph saved.")
print("Results saved in:", OUTPUT_DIR)
print("\nMODEL COMPARISON COMPLETED")