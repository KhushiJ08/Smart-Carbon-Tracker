import pandas as pd
import pickle

from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

MODEL_FILE = BASE_DIR / "saved_models" / "random_forest_energy_model.pkl"

DATA_FILE = (
    BASE_DIR / "datasets" / "processed" /
    "daily_energy_quality.csv"
)

with open(MODEL_FILE, "rb") as file:
    model = pickle.load(file)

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

sample = df[features].tail(1)

prediction = model.predict(sample)[0]

print("\nSAVED MODEL TEST")
print("-----------------------")
print("Model loaded successfully.")
print("Input features:")
print(sample.to_string(index=False))
print("\nPredicted electricity consumption:",
      round(prediction, 2), "kWh")

print("\nMODEL TEST COMPLETED SUCCESSFULLY")