import sys
import json
import os
import joblib
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

model_path = os.path.join(
    BASE_DIR,
    "ai",
    "saved_models",
    "transport_emission_model.pkl"
)

model = joblib.load(model_path)

vehicle = json.loads(sys.stdin.read())

df = pd.DataFrame([vehicle])

prediction = model.predict(df)[0]

result = {
    "success": True,
    "predicted_co2_emissions": round(float(prediction), 2),
    "unit": "g/km",
    "model": "Random Forest Regressor"
}

print(json.dumps(result))