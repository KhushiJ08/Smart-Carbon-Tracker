import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

DATA_FILE = BASE_DIR / "datasets" / "processed" / "daily_energy_quality.csv"
OUTPUT_DIR = BASE_DIR / "datasets" / "processed" / "eda"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(DATA_FILE, parse_dates=["date"])
df = df.sort_values("date")

print("\nREAL DATASET EDA")
print("-----------------------")

print("\nDataset Shape:")
print(df.shape)

print("\nStatistical Summary:")
print(df["daily_energy_kwh"].describe())

print("\nDate Range:")
print(df["date"].min(), "to", df["date"].max())

print("\nMissing Values:")
print(df.isnull().sum())

print("\n1. Daily Energy Consumption Trend")

plt.figure(figsize=(14, 5))
plt.plot(df["date"], df["daily_energy_kwh"])
plt.title("Daily Household Electricity Consumption")
plt.xlabel("Date")
plt.ylabel("Energy Consumption (kWh)")
plt.tight_layout()
plt.savefig(OUTPUT_DIR / "daily_energy_trend.png")
plt.close()

print("Daily trend graph saved.")

print("\n2. Energy Consumption Distribution")

plt.figure(figsize=(8, 5))
plt.hist(df["daily_energy_kwh"], bins=30, edgecolor="black")
plt.title("Distribution of Daily Electricity Consumption")
plt.xlabel("Energy Consumption (kWh)")
plt.ylabel("Frequency")
plt.tight_layout()
plt.savefig(OUTPUT_DIR / "energy_distribution.png")
plt.close()

print("Distribution graph saved.")

print("\n3. Monthly Average Consumption")

df["month"] = df["date"].dt.to_period("M").astype(str)

monthly = df.groupby("month")["daily_energy_kwh"].mean()

plt.figure(figsize=(14, 5))
plt.plot(monthly.index, monthly.values, marker="o")
plt.title("Monthly Average Electricity Consumption")
plt.xlabel("Month")
plt.ylabel("Average Consumption (kWh)")
plt.xticks(rotation=90)
plt.tight_layout()
plt.savefig(OUTPUT_DIR / "monthly_energy_trend.png")
plt.close()

print("Monthly trend graph saved.")

print("\nEDA COMPLETED SUCCESSFULLY")
print("Graphs saved in:", OUTPUT_DIR)