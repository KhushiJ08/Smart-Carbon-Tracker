import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

from pathlib import Path
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error

BASE_DIR = Path(__file__).resolve().parent

DATA_FILE = BASE_DIR / "datasets" / "processed" / "daily_energy_quality.csv"

OUTPUT_DIR = BASE_DIR / "datasets" / "processed" / "backtesting_results"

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

# Historical forecast starting points

forecast_origins = [
    int(len(df) * 0.65),
    int(len(df) * 0.70),
    int(len(df) * 0.75),
    int(len(df) * 0.80),
    int(len(df) * 0.85),
    int(len(df) * 0.90)
]

all_results = []
all_predictions = []

print("\n7-DAY RECURSIVE FORECAST BACKTESTING")
print("---------------------------------------")

for origin_number, origin in enumerate(forecast_origins, start=1):

    train = df.iloc[:origin].copy()

    future = df.iloc[origin:origin + 7].copy()

    if len(future) < 7:
        continue

    X_train = train[features]
    y_train = train["daily_energy_kwh"]

    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )

    model.fit(X_train, y_train)

    history = list(y_train.values)

    rf_predictions = []

    for i in range(7):

        forecast_date = future.iloc[i]["date"]

        input_data = pd.DataFrame([{
            "day_of_week": forecast_date.day_of_week,
            "month": forecast_date.month,
            "day_of_year": forecast_date.day_of_year,
            "lag_1": history[-1],
            "lag_7": history[-7],
            "lag_14": history[-14],
            "rolling_mean_7": np.mean(history[-7:])
        }])

        prediction = model.predict(input_data)[0]

        prediction = max(prediction, 0)

        rf_predictions.append(prediction)

        history.append(prediction)

    actual_values = future["daily_energy_kwh"].values

    # Seasonal Naive baseline

    seasonal_predictions = future["lag_7"].values

    models = {
        "Random Forest": rf_predictions,
        "Seasonal Naive": seasonal_predictions
    }

    print(f"\nForecast Window {origin_number}")
    print("--------------------------------")

    for model_name, predictions in models.items():

        mae = mean_absolute_error(
            actual_values,
            predictions
        )

        rmse = np.sqrt(
            mean_squared_error(
                actual_values,
                predictions
            )
        )

        all_results.append({
            "Window": origin_number,
            "Model": model_name,
            "Forecast_Start": future.iloc[0]["date"],
            "Forecast_End": future.iloc[-1]["date"],
            "MAE": mae,
            "RMSE": rmse
        })

        print(model_name)
        print("MAE:", round(mae, 4))
        print("RMSE:", round(rmse, 4))

        for date, actual, predicted in zip(
            future["date"],
            actual_values,
            predictions
        ):

            all_predictions.append({
                "Window": origin_number,
                "Model": model_name,
                "Date": date,
                "Actual_kWh": actual,
                "Predicted_kWh": predicted
            })


# Save results

results_df = pd.DataFrame(all_results)

predictions_df = pd.DataFrame(all_predictions)

results_df.to_csv(
    OUTPUT_DIR / "backtesting_metrics.csv",
    index=False
)

predictions_df.to_csv(
    OUTPUT_DIR / "backtesting_predictions.csv",
    index=False
)


# Average performance

summary = results_df.groupby("Model")[
    ["MAE", "RMSE"]
].mean().reset_index()

summary = summary.sort_values("MAE")

print("\nAVERAGE 7-DAY BACKTESTING PERFORMANCE")
print("---------------------------------------")

print(summary.to_string(index=False))

print("\nBest Performing Model:", summary.iloc[0]["Model"])


# Plot model comparison

plt.figure(figsize=(10, 6))

for model_name in summary["Model"]:

    model_data = results_df[
        results_df["Model"] == model_name
    ]

    plt.plot(
        model_data["Window"],
        model_data["MAE"],
        marker="o",
        label=model_name
    )

plt.title("7-Day Forecast Backtesting")
plt.xlabel("Forecast Window")
plt.ylabel("MAE (kWh)")
plt.legend()
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "backtesting_comparison.png"
)

plt.close()

print("\nBacktesting graph saved.")

print("Results saved in:", OUTPUT_DIR)

print("\nBACKTESTING COMPLETED SUCCESSFULLY")