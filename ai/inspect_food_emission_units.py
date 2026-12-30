import pandas as pd

df = pd.read_csv("ai/datasets/raw/Food_Production.csv")

columns = [
    "Food product",
    "Total_emissions",
    "Greenhouse gas emissions per 1000kcal (kgCO₂eq per 1000kcal)",
    "Greenhouse gas emissions per 100g protein (kgCO₂eq per 100g protein)"
]

print("\nFOOD EMISSION VALUES")
print(df[columns].to_string(index=False))

print("\nTOTAL EMISSION STATISTICS")
print(df["Total_emissions"].describe())

print("\nCHECKING EMISSION COMPONENTS")

stages = [
    "Land use change",
    "Animal Feed",
    "Farm",
    "Processing",
    "Transport",
    "Packging",
    "Retail"
]

df["Calculated_Total"] = df[stages].sum(axis=1)

print(
    df[
        ["Food product", "Total_emissions", "Calculated_Total"]
    ].head(15).to_string(index=False)
)