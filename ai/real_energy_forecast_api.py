import pandas as pd
import numpy as np
import pickle
import json
import sys

from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

MODEL_FILE = BASE_DIR / "saved_models" / "random_forest_energy_model.pkl"

DATA_FILE = (
    BASE_DIR / "datasets" / "processed" /
    "daily_energy_quality.csv"
)

try:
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

    history = list(df["daily_energy_kwh"].values)

    last_date = df["date"].iloc[-1]

    forecasts = []

    for i in range(1, 8):

        forecast_date = last_date + pd.Timedelta(days=i)

        input_data = pd.DataFrame([{
            "day_of_week": forecast_date.day_of_week,
            "month": forecast_date.month,
            "day_of_year": forecast_date.day_of_year,
            "lag_1": history[-1],
            "lag_7": history[-7],
            "lag_14": history[-14],
            "rolling_mean_7": np.mean(history[-7:])
        }])

        prediction = float(model.predict(input_data)[0])

        prediction = max(prediction, 0)

        history.append(prediction)

        forecasts.append({
            "date": forecast_date.strftime("%Y-%m-%d"),
            "predicted_energy_kwh": round(prediction, 3)
        })

    total_energy = sum(
        item["predicted_energy_kwh"] for item in forecasts
    )

    result = {
        "success": True,
        "model": "Random Forest Regressor",
        "dataset": "Household Electric Power Consumption",
        "dataset_location": "France",
        "forecast_type": "Historical household electricity demonstration",
        "forecast_horizon_days": 7,
        "last_historical_date": last_date.strftime("%Y-%m-%d"),
        "predictions": forecasts,
        "summary": {
            "total_predicted_energy_kwh": round(total_energy, 3),
            "average_daily_energy_kwh": round(total_energy / 7, 3)
        },
        "carbon_conversion": {
            "status": "Pending emission factor verification",
            "estimated_emissions_kg": None
        }
    }

    print(json.dumps(result))

except Exception as error:

    print(json.dumps({
        "success": False,
        "message": str(error)
    }))

    sys.exit(1)