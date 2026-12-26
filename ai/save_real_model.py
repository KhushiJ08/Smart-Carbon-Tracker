import pandas as pd
import pickle
import json

from pathlib import Path
from sklearn.ensemble import RandomForestRegressor

BASE_DIR = Path(__file__).resolve().parent

DATA_FILE = (
    BASE_DIR / "datasets" / "processed" /
    "daily_energy_quality.csv"
)

MODEL_DIR = BASE_DIR / "saved_models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)

MODEL_FILE = MODEL_DIR / "random_forest_energy_model.pkl"
METADATA_FILE = MODEL_DIR / "model_metadata.json"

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

with open(MODEL_FILE, "wb") as file:
    pickle.dump(model, file)

metadata = {
    "model_name": "Random Forest Regressor",
    "purpose": "Daily household electricity consumption forecasting",
    "dataset": "Household Electric Power Consumption",
    "data_source": "Kaggle / UCI",
    "training_records": len(df),
    "target": "daily_energy_kwh",
    "features": features,
    "forecast_horizon_days": 7,
    "n_estimators": 200,
    "max_depth": 10,
    "random_state": 42,
    "validation_mae": 4.239729,
    "validation_rmse": 5.476489,
    "validation_r2": 0.292992,
    "backtesting_mae": 4.449068,
    "backtesting_rmse": 5.259905
}

with open(METADATA_FILE, "w") as file:
    json.dump(metadata, file, indent=4)

print("\nMODEL PACKAGING COMPLETED")
print("--------------------------------")

print("Model:", MODEL_FILE)
print("Metadata:", METADATA_FILE)

print("Training records:", len(df))
print("Features:", features)

print("\nRandom Forest model saved successfully.")