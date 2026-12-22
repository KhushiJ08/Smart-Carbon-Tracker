import pandas as pd
import numpy as np
from pathlib import Path

from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

from statsmodels.tsa.holtwinters import ExponentialSmoothing

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "datasets"

df = pd.read_csv(DATA_DIR / "daily_emissions_sample.csv")

df["date"] = pd.to_datetime(df["date"])
df = df.sort_values("date").reset_index(drop=True)

emissions = df["emission"].astype(float)

split = int(len(df) * 0.8)

train = emissions.iloc[:split]
test = emissions.iloc[split:]

if len(train) < 7 or len(test) < 2:
    raise ValueError("Not enough data for model evaluation.")

results = []

moving_predictions = []
history = list(train)

for actual in test:
    prediction = np.mean(history[-7:])
    moving_predictions.append(prediction)
    history.append(actual)

X_train = np.arange(len(train)).reshape(-1, 1)
X_test = np.arange(len(train), len(emissions)).reshape(-1, 1)

lr_model = LinearRegression()
lr_model.fit(X_train, train)

lr_predictions = lr_model.predict(X_test)

es_model = ExponentialSmoothing(
    train,
    trend="add",
    damped_trend=True,
    seasonal=None
)

es_fitted = es_model.fit()
es_predictions = es_fitted.forecast(len(test))

models = {
    "Moving Average": moving_predictions,
    "Linear Regression": lr_predictions,
    "Exponential Smoothing": es_predictions
}

for model_name, predictions in models.items():
    results.append({
        "Model": model_name,
        "MAE": mean_absolute_error(test, predictions),
        "RMSE": np.sqrt(mean_squared_error(test, predictions)),
        "R2 Score": r2_score(test, predictions)
    })

comparison = pd.DataFrame(results)

comparison[["MAE", "RMSE", "R2 Score"]] = comparison[
    ["MAE", "RMSE", "R2 Score"]
].round(3)

print("\nTHREE-MODEL PERFORMANCE COMPARISON")
print("----------------------------------")
print(comparison.to_string(index=False))

best_model = comparison.loc[comparison["MAE"].idxmin(), "Model"]

print("\nBest Performing Model:", best_model)

comparison.to_csv(
    DATA_DIR / "model_comparison.csv",
    index=False
)

print("\nComparison saved successfully!")