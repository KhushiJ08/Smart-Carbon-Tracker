import pandas as pd
import os

file_path = "ai/datasets/raw/Food_Production.csv"

df = pd.read_csv(file_path)

print("\nDATASET OVERVIEW")
print("-------------------------")

print("Shape:", df.shape)

print("\nCOLUMN NAMES")
print(df.columns.tolist())

print("\nFIRST 10 RECORDS")
print(df.head(10))

print("\nDATA TYPES")
print(df.dtypes)

print("\nMISSING VALUES")
print(df.isnull().sum())

print("\nDUPLICATE RECORDS")
print(df.duplicated().sum())

print("\nNUMERICAL STATISTICS")
print(df.describe())

print("\nCATEGORICAL DETAILS")

for column in df.select_dtypes(include="object").columns:
    print(f"\n{column}")
    print(df[column].value_counts().head(10))