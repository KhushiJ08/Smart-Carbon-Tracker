import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

from pathlib import Path
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

BASE_DIR = Path(__file__).resolve().parent

DATA_FILE = BASE_DIR / "datasets" / "processed" / "daily_energy_quality.csv"

OUTPUT_DIR = BASE_DIR / "datasets" / "processed" / "validation_results"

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

target = "daily_energy_kwh"

# Three chronological validation windows

windows = [
    {"name": "Window 1", "train_end": 0.60, "test_end": 0.70},
    {"name": "Window 2", "train_end": 0.70, "test_end": 0.80},
    {"name": "Window 3", "train_end": 0.80, "test_end": 0.90}
]

results = []
prediction_records = []

print("\nRANDOM FOREST MODEL VALIDATION")
print("--------------------------------")

for window in windows:

    train_end = int(len(df) * window["train_end"])
    test_end = int(len(df) * window["test_end"])

    train = df.iloc[:train_end].copy()
    test = df.iloc[train_end:test_end].copy()

    X_train = train[features]
    y_train = train[target]

    X_test = test[features]
    y_test = test[target]

    # Random Forest

    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )

    model.fit(X_train, y_train)

    rf_predictions = model.predict(X_test)
    rf_predictions = np.maximum(rf_predictions, 0)

    # Seasonal Naive: previous week's same day

    seasonal_predictions = test["lag_7"].values

    models = {
        "Random Forest": rf_predictions,
        "Seasonal Naive": seasonal_predictions
    }

    print(f"\n{window['name']}")
    print("--------------------------------")

    for model_name, predictions in models.items():

        mae = mean_absolute_error(y_test, predictions)

        rmse = np.sqrt(
            mean_squared_error(y_test, predictions)
        )

        r2 = r2_score(y_test, predictions)

        results.append({
            "Window": window["name"],
            "Model": model_name,
            "MAE": mae,
            "RMSE": rmse,
            "R2": r2
        })

        print(model_name)
        print("MAE:", round(mae, 4))
        print("RMSE:", round(rmse, 4))
        print("R2:", round(r2, 4))

        for date, actual, predicted in zip(
            test["date"],
            y_test,
            predictions
        ):

            prediction_records.append({
                "window": window["name"],
                "model": model_name,
                "date": date,
                "actual_kwh": actual,
                "predicted_kwh": predicted
            })


# Save validation results

results_df = pd.DataFrame(results)

predictions_df = pd.DataFrame(prediction_records)

results_df.to_csv(
    OUTPUT_DIR / "validation_metrics.csv",
    index=False
)

predictions_df.to_csv(
    OUTPUT_DIR / "validation_predictions.csv",
    index=False
)


# Average performance across windows

summary = results_df.groupby("Model")[
    ["MAE", "RMSE", "R2"]
].mean().reset_index()

summary = summary.sort_values("MAE")

print("\nAVERAGE VALIDATION PERFORMANCE")
print("--------------------------------")

print(summary.to_string(index=False))

best_model = summary.iloc[0]["Model"]

print("\nBest Model:", best_model)


# Plot comparison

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

plt.title("Model Validation Across Three Time Windows")
plt.xlabel("Validation Window")
plt.ylabel("Mean Absolute Error (kWh)")
plt.legend()
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "validation_comparison.png"
)

plt.close()

print("\nValidation graph saved.")

print("Results saved in:", OUTPUT_DIR)

print("\nMODEL VALIDATION COMPLETED")