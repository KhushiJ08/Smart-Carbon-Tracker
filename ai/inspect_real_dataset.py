import pandas as pd
from pathlib import Path

file_path = Path(__file__).parent / "datasets" / "raw" / "household_power_consumption.txt"

df = pd.read_csv(
    file_path,
    sep=";",
    na_values=["?"],
    low_memory=False
)

print("\nDATASET SHAPE")
print(df.shape)

print("\nCOLUMN NAMES")
print(df.columns.tolist())

print("\nFIRST 5 RECORDS")
print(df.head())

print("\nDATA TYPES")
print(df.dtypes)

print("\nMISSING VALUES")
print(df.isnull().sum())

print("\nDATASET INFORMATION")
print(df.info())

print("\nDATE RANGE")
print(df["Date"].min(), "to", df["Date"].max())
