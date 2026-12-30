import pandas as pd
import matplotlib.pyplot as plt
import os

file_path = "ai/datasets/raw/CO2 Emissions_Canada.csv"

df = pd.read_csv(file_path)

print("\nORIGINAL DATASET")
print("-------------------------")
print("Total records:", len(df))

print("\nDUPLICATE ANALYSIS")
print("-------------------------")
print("Duplicate rows:", df.duplicated().sum())

df = df.drop_duplicates()

print("Records after removing duplicates:", len(df))

print("\nUPDATED DATASET")
print("-------------------------")
print(df.describe())

print("\nVEHICLE CLASS DISTRIBUTION")
print(df["Vehicle Class"].value_counts())

print("\nFUEL TYPE DISTRIBUTION")
print(df["Fuel Type"].value_counts())

print("\nTRANSMISSION DISTRIBUTION")
print(df["Transmission"].value_counts())

print("\nAVERAGE CO2 EMISSIONS BY FUEL TYPE")
print(df.groupby("Fuel Type")["CO2 Emissions(g/km)"].mean())

os.makedirs("ai/datasets/processed", exist_ok=True)

df.to_csv(
    "ai/datasets/processed/transport_cleaned.csv",
    index=False
)

plt.figure(figsize=(9, 5))
plt.hist(df["CO2 Emissions(g/km)"], bins=30, edgecolor="black")
plt.title("Distribution of Vehicle CO2 Emissions")
plt.xlabel("CO2 Emissions (g/km)")
plt.ylabel("Number of Vehicles")
plt.tight_layout()
plt.savefig("ai/datasets/processed/transport_emissions_distribution.png")

plt.figure(figsize=(9, 5))
df.groupby("Fuel Type")["CO2 Emissions(g/km)"].mean().sort_values().plot(
    kind="bar"
)
plt.title("Average CO2 Emissions by Fuel Type")
plt.xlabel("Fuel Type")
plt.ylabel("Average CO2 Emissions (g/km)")
plt.xticks(rotation=0)
plt.tight_layout()
plt.savefig("ai/datasets/processed/transport_fuel_comparison.png")

print("\nEDA COMPLETED SUCCESSFULLY")