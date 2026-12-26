import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

from pathlib import Path
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from statsmodels.tsa.holtwinters import ExponentialSmoothing

BASE_DIR = Path(__file__).resolve().parent

DATA_FILE = BASE_DIR / "datasets" / "processed" / "daily_energy_quality.csv"
OUTPUT_DIR = BASE_DIR / "datasets" / "processed" / "advanced_model_results"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(DATA_FILE, parse_dates=["date"])
df = df.sort_values("date").reset_index(drop=True)

df["day_of_week"] = df["date"].dt.dayofweek
df["month"] = df["date"].dt.month
df["day_of_year"] = df["date"].dt.dayofyear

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

split_index = int(len(df) * 0.80)

train = df.iloc[:split_index].copy()
test = df.iloc[split_index:].copy()

X_train = train[features]
X_test = test[features]

y_train = train["daily_energy_kwh"]
y_test = test["daily_energy_kwh"]

print("\nADVANCED REAL DATASET MODEL COMPARISON")
print("---------------------------------------")

print("Total records:", len(df))
print("Training records:", len(train))
print("Testing records:", len(test))

results = []

predictions = pd.DataFrame({
    "date": test["date"].values,
    "actual_energy_kwh": y_test.values
})


def evaluate_model(name, actual, predicted):

    predicted = np.maximum(predicted, 0)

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

    return predicted


# 1. Rolling 7-Day Moving Average

history = list(y_train.values)
moving_average_predictions = []

for actual_value in y_test.values:

    prediction = np.mean(history[-7:])
    moving_average_predictions.append(prediction)

    history.append(actual_value)

moving_average_predictions = evaluate_model(
    "Rolling Moving Average",
    y_test.values,
    np.array(moving_average_predictions)
)

predictions["moving_average"] = moving_average_predictions


# 2. Linear Regression

linear_model = LinearRegression()

linear_model.fit(X_train, y_train)

linear_predictions = linear_model.predict(X_test)

linear_predictions = evaluate_model(
    "Linear Regression",
    y_test.values,
    linear_predictions
)

predictions["linear_regression"] = linear_predictions


# 3. Random Forest

random_forest = RandomForestRegressor(
    n_estimators=200,
    max_depth=10,
    min_samples_split=5,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=-1
)

random_forest.fit(X_train, y_train)

rf_predictions = random_forest.predict(X_test)

rf_predictions = evaluate_model(
    "Random Forest",
    y_test.values,
    rf_predictions
)

predictions["random_forest"] = rf_predictions


# 4. Exponential Smoothing

try:

    exponential_model = ExponentialSmoothing(
        y_train.values,
        trend="add",
        seasonal="add",
        seasonal_periods=7,
        initialization_method="estimated"
    )

    fitted_model = exponential_model.fit(optimized=True)

    exponential_predictions = []

    for actual_value in y_test.values:

        next_prediction = fitted_model.forecast(1)[0]

        exponential_predictions.append(next_prediction)

        fitted_model = fitted_model.append(
            [actual_value],
            refit=False
        )

    exponential_predictions = evaluate_model(
        "Exponential Smoothing",
        y_test.values,
        np.array(exponential_predictions)
    )

    predictions["exponential_smoothing"] = exponential_predictions

except Exception as error:

    print("\nExponential Smoothing failed:", error)


# Compare all models

results_df = pd.DataFrame(results)

results_df = results_df.sort_values("MAE")

print("\nFINAL MODEL COMPARISON")
print("---------------------------------------")

print(results_df.to_string(index=False))

best_model = results_df.iloc[0]["Model"]

print("\nBest Performing Model:", best_model)


# Save results

results_df.to_csv(
    OUTPUT_DIR / "advanced_model_comparison.csv",
    index=False
)

predictions.to_csv(
    OUTPUT_DIR / "advanced_test_predictions.csv",
    index=False
)


# Plot comparison

plt.figure(figsize=(15, 7))

plt.plot(
    predictions["date"],
    predictions["actual_energy_kwh"],
    label="Actual Consumption"
)

for column in predictions.columns:

    if column not in ["date", "actual_energy_kwh"]:

        plt.plot(
            predictions["date"],
            predictions[column],
            label=column.replace("_", " ").title()
        )

plt.title("Advanced Model Comparison - Real Electricity Dataset")
plt.xlabel("Date")
plt.ylabel("Daily Electricity Consumption (kWh)")
plt.legend()
plt.xticks(rotation=45)
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "advanced_model_comparison.png"
)

plt.close()

print("\nGraph saved successfully.")

print("All results saved in:", OUTPUT_DIR)

print("\nADVANCED MODEL COMPARISON COMPLETED")