import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
RAW_FILE = BASE_DIR / "datasets" / "raw" / "household_power_consumption.txt"
OUTPUT_FILE = BASE_DIR / "datasets" / "processed" / "daily_energy_consumption.csv"

OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(
    RAW_FILE,
    sep=";",
    na_values=["?"],
    low_memory=False
)

df["DateTime"] = pd.to_datetime(
    df["Date"] + " " + df["Time"],
    format="%d/%m/%Y %H:%M:%S",
    errors="coerce"
)

df["Global_active_power"] = pd.to_numeric(
    df["Global_active_power"],
    errors="coerce"
)

df = df.dropna(subset=["DateTime", "Global_active_power"])
df = df.sort_values("DateTime")

df["Energy_kWh"] = df["Global_active_power"] / 60

daily_data = df.groupby(
    df["DateTime"].dt.date
).agg(
    daily_energy_kwh=("Energy_kWh", "sum"),
    valid_readings=("Energy_kWh", "count")
).reset_index()

daily_data = daily_data.rename(columns={"DateTime": "date"})

daily_data["date"] = pd.to_datetime(daily_data["date"])

daily_data["coverage_percent"] = (
    daily_data["valid_readings"] / 1440
) * 100

quality_data = daily_data[
    daily_data["coverage_percent"] >= 95
].copy()

QUALITY_FILE = BASE_DIR / "datasets" / "processed" / "daily_energy_quality.csv"

quality_data.to_csv(QUALITY_FILE, index=False)

print("\nDATA QUALITY CHECK")
print("-----------------------")
print("Total daily records:", len(daily_data))
print("Days with at least 95% coverage:", len(quality_data))
print("Days excluded:", len(daily_data) - len(quality_data))
print("Minimum coverage in selected data:",
      round(quality_data["coverage_percent"].min(), 2), "%")

print("\nCLEANED DAILY ENERGY SUMMARY")
print(quality_data["daily_energy_kwh"].describe())

