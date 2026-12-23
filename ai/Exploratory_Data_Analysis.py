import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.read_csv("ai/datasets/daily_emissions_sample.csv")

print("\nEDA SUMMARY")
print("Average Emission:", df["emission"].mean())
print("Maximum Emission:", df["emission"].max())
print("Minimum Emission:", df["emission"].min())
print("Standard Deviation:", df["emission"].std())

df["day"] = range(1, len(df) + 1)

# 1. Daily Emission Trend
plt.figure(figsize=(10, 5))
plt.plot(df["day"], df["emission"], marker="o")
plt.title("Daily Carbon Emission Trend")
plt.xlabel("Day")
plt.ylabel("Emission (kg CO2)")
plt.grid(True)
plt.savefig("ai/datasets/eda_daily_trend.png")
plt.show()

# 2. Emission Distribution
plt.figure(figsize=(8, 5))
sns.histplot(df["emission"], bins=10, kde=True)
plt.title("Carbon Emission Distribution")
plt.xlabel("Emission (kg CO2)")
plt.ylabel("Frequency")
plt.savefig("ai/datasets/eda_distribution.png")
plt.show()

# 3. Weekly Emission Pattern
df["week"] = (df["day"] - 1) // 7 + 1
weekly = df.groupby("week")["emission"].sum()

plt.figure(figsize=(8, 5))
weekly.plot(kind="bar")
plt.title("Weekly Carbon Emission Pattern")
plt.xlabel("Week")
plt.ylabel("Total Emission (kg CO2)")
plt.savefig("ai/datasets/eda_weekly_pattern.png")
plt.show()

# 4. Daily Emission Variation
plt.figure(figsize=(8, 5))
sns.boxplot(y=df["emission"])
plt.title("Daily Emission Variation")
plt.ylabel("Emission (kg CO2)")
plt.savefig("ai/datasets/eda_variation.png")
plt.show()

print("\nWEEKLY EMISSION TOTALS")
print(weekly)

print("\nEDA COMPLETED SUCCESSFULLY")