import pandas as pd
import numpy as np
import os

from sklearn.model_selection import GroupShuffleSplit, GroupKFold, cross_validate
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.inspection import permutation_importance

df = pd.read_csv("ai/datasets/processed/transport_cleaned.csv")

target = "CO2 Emissions(g/km)"

X = df.drop(columns=[target])
y = df[target]

groups = (
    df["Make"].astype(str) + "_" +
    df["Model"].astype(str)
)

categorical_features = X.select_dtypes(
    include=["object", "str"]
).columns.tolist()

numerical_features = X.select_dtypes(
    include=["number"]
).columns.tolist()

preprocessor = ColumnTransformer(
    transformers=[
        ("categorical", OneHotEncoder(handle_unknown="ignore"),
         categorical_features),
        ("numerical", "passthrough", numerical_features)
    ]
)

model = Pipeline([
    ("preprocessing", preprocessor),
    ("model", RandomForestRegressor(
        n_estimators=200,
        random_state=42,
        n_jobs=-1
    ))
])

splitter = GroupShuffleSplit(
    n_splits=1,
    test_size=0.2,
    random_state=42
)

train_index, test_index = next(
    splitter.split(X, y, groups)
)

X_train = X.iloc[train_index]
X_test = X.iloc[test_index]

y_train = y.iloc[train_index]
y_test = y.iloc[test_index]

model.fit(X_train, y_train)

predictions = model.predict(X_test)

mae = mean_absolute_error(y_test, predictions)
rmse = np.sqrt(mean_squared_error(y_test, predictions))
r2 = r2_score(y_test, predictions)

print("\nGROUPED TEST RESULTS")
print("-------------------------")
print("Training records:", len(X_train))
print("Testing records:", len(X_test))
print("MAE:", round(mae, 4))
print("RMSE:", round(rmse, 4))
print("R2 Score:", round(r2, 4))

cv = GroupKFold(n_splits=5)

cv_results = cross_validate(
    model,
    X,
    y,
    groups=groups,
    cv=cv,
    scoring={
        "MAE": "neg_mean_absolute_error",
        "RMSE": "neg_root_mean_squared_error",
        "R2": "r2"
    },
    n_jobs=1
)

print("\n5-FOLD GROUPED CROSS-VALIDATION")
print("-------------------------")
print("Average MAE:", round(-cv_results["test_MAE"].mean(), 4))
print("Average RMSE:", round(-cv_results["test_RMSE"].mean(), 4))
print("Average R2:", round(cv_results["test_R2"].mean(), 4))

importance = permutation_importance(
    model,
    X_test,
    y_test,
    n_repeats=5,
    random_state=42,
    scoring="neg_mean_absolute_error",
    n_jobs=-1
)

importance_df = pd.DataFrame({
    "Feature": X.columns,
    "Importance": importance.importances_mean
}).sort_values(
    by="Importance",
    ascending=False
)

print("\nFEATURE IMPORTANCE")
print("-------------------------")
print(importance_df.to_string(index=False))

os.makedirs("ai/datasets/processed", exist_ok=True)

importance_df.to_csv(
    "ai/datasets/processed/transport_feature_importance.csv",
    index=False
)

print("\nVALIDATION COMPLETED SUCCESSFULLY")