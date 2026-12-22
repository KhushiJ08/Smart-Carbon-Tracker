import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "datasets"

df = pd.read_csv(DATA_DIR / "daily_emissions_sample.csv")

df["date"] = pd.to_datetime(df["date"])

print("\nDATASET INFORMATION")
print("-------------------")
print(df.info())

print("\nSTATISTICAL SUMMARY")
print(df["emission"].describe())

print("\nMISSING VALUES")
print(df.isnull().sum())

print("\nTOTAL EMISSIONS:", round(df["emission"].sum(), 2))
print("AVERAGE EMISSIONS:", round(df["emission"].mean(), 2))
print("MAXIMUM EMISSIONS:", round(df["emission"].max(), 2))
print("MINIMUM EMISSIONS:", round(df["emission"].min(), 2))

plt.figure(figsize=(10, 5))

plt.plot(df["date"], df["emission"], marker="o")

plt.xlabel("Date")
plt.ylabel("Emission (kg CO2)")
plt.title("Daily Carbon Emission Analysis")
plt.xticks(rotation=45)
plt.tight_layout()

plt.savefig(DATA_DIR / "eda_emission_trend.png")

plt.show()

print("\nEDA completed successfully!")