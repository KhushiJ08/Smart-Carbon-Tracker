# AI Model Plan – Smart Carbon Tracker

## 1. Understanding the AI Requirement

The aim of integrating AI into the Smart Carbon Tracker is to predict carbon emissions based on user activities. Instead of only calculating emissions, the system uses a machine learning model to estimate CO₂ output.

The main input features considered are transport, electricity, and fuel usage. A regression model is suitable because the predicted carbon emission is a continuous numerical value.

The AI system processes user input through a trained model and returns the predicted carbon emission, which can be displayed on the dashboard.

## 2. Dataset Description

A synthetic dataset containing 1,500 records was prepared for training and evaluating the machine learning models.

The dataset includes the following features:

| Feature         | Description              |
| --------------- | ------------------------ |
| Transport       | Daily distance travelled |
| Electricity     | Electricity consumption  |
| Fuel            | Fuel consumption         |
| Carbon Emission | Target value in kg CO₂   |

The target emission values were generated using a mathematical relationship:

Carbon Emission = (0.35 × Transport) + (0.45 × Electricity) + (0.20 × Fuel) + Random Noise

The dataset was divided into training and testing sets using an 80:20 split.

## 3. Data Preprocessing

The following preprocessing steps were performed:

- Loading the dataset using Pandas.
- Separating input features and the target variable.
- Splitting the dataset into training and testing sets.
- Preparing the data for machine learning model training.
- Evaluating the trained models using test data.

A fixed random state of 42 was used to maintain consistency during the train-test split.

## 4. Machine Learning Models

Three regression algorithms were evaluated for carbon emission prediction.

### Linear Regression

Linear Regression was used to establish a baseline model and identify the relationship between input features and carbon emissions.

### Random Forest Regressor

Random Forest was evaluated to understand how an ensemble of decision trees performs on the dataset.

### XGBoost Regressor

XGBoost was also evaluated as a boosting-based regression algorithm to compare its prediction performance.

## 5. Model Evaluation

The models were evaluated using three performance metrics:

- Mean Absolute Error (MAE)
- Root Mean Squared Error (RMSE)
- R² Score

The obtained results were:

| Model             |   MAE |  RMSE | R² Score |
| ----------------- | ----: | ----: | -------: |
| Linear Regression | 1.551 | 1.997 |   0.9544 |
| Random Forest     | 1.765 | 2.266 |   0.9413 |
| XGBoost           | 1.740 | 2.244 |   0.9424 |

Based on the evaluation results, Linear Regression achieved the lowest MAE and RMSE and the highest R² score among the three models.

Therefore, Linear Regression was selected as the final model for integration.

## 6. Model Training and Saving

The selected model was trained using the prepared dataset.

The trained model was saved as a serialized file named:

`model.pkl`

The project also contains the following AI-related files:

- `train_and_evaluate.py` – Used for model training and evaluation.
- `predict.py` – Used for generating predictions.
- `model.py` – Contains model-related functionality.
- `carbon_emissions_dataset.csv` – Training dataset.
- `model.pkl` – Saved trained model.

## 7. Backend Integration

The trained machine learning model is integrated with the backend of the Smart Carbon Tracker.

The backend provides an API through which the frontend can request carbon emission predictions.

The general prediction workflow is:

1. The user enters activity-related information.
2. The frontend sends the input data to the backend.
3. The backend processes the input.
4. The trained machine learning model generates a prediction.
5. The predicted carbon emission is returned to the frontend.
6. The dashboard displays the prediction to the user.

## 8. Frontend Integration

The prediction functionality is connected to the Smart Carbon Tracker dashboard.

The dashboard presents carbon emission information in a user-friendly manner. This allows users to understand their estimated environmental impact and make more informed decisions about their daily activities.

The AI prediction feature complements the existing activity tracking and emission analysis functionalities.

## 9. Model Performance Visualizations

The following visualizations were generated during model evaluation:

- `model_comparison.png` – Comparison of the evaluated machine learning models.
- `actual_vs_predicted.png` – Comparison between actual and predicted emission values.
- `residual_plot.png` – Visualization of prediction errors.

These visualizations help assess and understand the performance of the trained models.

## 10. Limitations

The current model is trained on a synthetic dataset. Therefore, its predictions depend on the patterns and assumptions used while generating the dataset.

Real-world carbon emissions may vary depending on geographical location, vehicle type, electricity source, fuel type, and individual usage patterns.

Further improvements can be made by training the model on larger and more realistic datasets.

## 11. Future Improvements

Future improvements may include:

- Training the model using real-world carbon emission datasets.
- Exploring advanced machine learning algorithms.
- Improving prediction accuracy using additional input features.
- Personalizing recommendations based on user activity patterns.
- Continuously evaluating and improving model performance.

## 12. Conclusion

The AI integration adds predictive capability to the Smart Carbon Tracker. Three regression models were evaluated, and Linear Regression was selected based on its performance on the test dataset.

The trained model is saved and integrated with the backend to support carbon emission prediction. This feature helps extend the application beyond basic emission tracking by providing users with estimated carbon emission values.
