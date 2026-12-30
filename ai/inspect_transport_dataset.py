import pandas as pd

file_path = "ai/datasets/raw/CO2 Emissions_Canada.csv"

df = pd.read_csv(file_path)

print("\nDATASET OVERVIEW")
print("-------------------------")

print("Shape:", df.shape)

print("\nCOLUMN NAMES:")
print(df.columns.tolist())

print("\nFIRST 5 RECORDS:")
print(df.head())

print("\nMISSING VALUES:")
print(df.isnull().sum())

print("\nDUPLICATE RECORDS:")
print(df.duplicated().sum())

print("\nDATA TYPES:")
print(df.dtypes)

print("\nSTATISTICAL SUMMARY:")
print(df.describe())

print("\nTARGET VARIABLE:")
print(df["CO2 Emissions(g/km)"].describe())