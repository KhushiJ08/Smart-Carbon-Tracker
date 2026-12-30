import pandas as pd
import matplotlib.pyplot as plt
import os

file_path = "ai/datasets/raw/Food_Production.csv"

df = pd.read_csv(file_path)

os.makedirs("ai/outputs/food_eda", exist_ok=True)

print("\nFOOD DATASET ANALYSIS")
print("----------------------------")

print("\nTotal Emissions Statistics")
print(df["Total_emissions"].describe())

print("\nTop 10 Highest Emission Food Products")

top_foods = df.sort_values(
    by="Total_emissions",
    ascending=False
).head(10)

print(top_foods[["Food product", "Total_emissions"]])

plt.figure(figsize=(12, 7))

plt.barh(
    top_foods["Food product"],
    top_foods["Total_emissions"]
)

plt.xlabel("Total Emissions")
plt.ylabel("Food Product")
plt.title("Top 10 Food Products by Total Emissions")
plt.gca().invert_yaxis()

plt.tight_layout()

plt.savefig(
    "ai/outputs/food_eda/top_food_emissions.png"
)

plt.show()


plt.figure(figsize=(12, 7))

plt.hist(
    df["Total_emissions"],
    bins=12,
    edgecolor="black"
)

plt.xlabel("Total Emissions")
plt.ylabel("Number of Food Products")
plt.title("Distribution of Food Production Emissions")

plt.tight_layout()

plt.savefig(
    "ai/outputs/food_eda/emission_distribution.png"
)

plt.show()


stage_columns = [
    "Land use change",
    "Animal Feed",
    "Farm",
    "Processing",
    "Transport",
    "Packging",
    "Retail"
]

stage_means = df[stage_columns].mean()

plt.figure(figsize=(11, 6))

stage_means.plot(kind="bar")

plt.xlabel("Production Stage")
plt.ylabel("Average Emissions")
plt.title("Average Emissions by Food Production Stage")

plt.xticks(rotation=35)

plt.tight_layout()

plt.savefig(
    "ai/outputs/food_eda/emissions_by_stage.png"
)

plt.show()

print("\nEDA completed successfully.")
print("Graphs saved inside ai/outputs/food_eda/")