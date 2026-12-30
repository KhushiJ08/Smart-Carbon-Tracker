import pandas as pd
import json
import sys
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATASET_PATH = os.path.join(
    BASE_DIR,
    "datasets",
    "raw",
    "Food_Production.csv"
)

df = pd.read_csv(DATASET_PATH)

food_data = {}

for _, row in df.iterrows():
    food_data[row["Food product"]] = float(
        row["Total_emissions"]
    )

try:
    user_input = json.loads(sys.stdin.read())

    food_product = user_input.get("food_product")
    quantity = float(user_input.get("quantity", 0))

    if food_product not in food_data:
        raise ValueError("Food product not found")

    if quantity <= 0:
        raise ValueError("Quantity must be greater than zero")

    emission_factor = food_data[food_product]

    total_emissions = quantity * emission_factor

    result = {
        "success": True,
        "food_product": food_product,
        "quantity_kg": quantity,
        "emission_factor": emission_factor,
        "predicted_emissions": round(total_emissions, 2),
        "unit": "kg CO2e",
        "method": "Food Production Emission Dataset"
    }

    print(json.dumps(result))

except Exception as error:

    print(json.dumps({
        "success": False,
        "message": str(error)
    }))
    