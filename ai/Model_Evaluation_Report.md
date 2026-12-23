Model Evaluation Report – Smart Carbon Tracker

1. Objective

The objective is to evaluate and compare different forecasting models for predicting daily carbon emissions.

2. Models Evaluated

Three models were compared:

Moving Average

Linear Regression

Exponential Smoothing

3. Evaluation Metrics

The following metrics were used:

MAE (Mean Absolute Error): Measures the average absolute difference between actual and predicted values.

RMSE (Root Mean Squared Error): Measures prediction errors while penalizing larger errors.

R² Score: Measures how well the model explains variations in emission values.

4. Model Comparison Results

Model

MAE

RMSE

R² Score

Moving Average

2.382

2.981

-1.824

Linear Regression

3.630

4.036

-4.175

Exponential Smoothing

3.774

4.147

-4.464

5. Observations

Moving Average achieved the lowest MAE and RMSE.

Linear Regression showed higher prediction errors.

Exponential Smoothing also showed higher errors than Moving Average.

All three models produced negative R² scores, indicating that their performance was worse than predicting the mean of the test observations.

6. Selected Model

Moving Average was the best-performing model among the three based on MAE and RMSE.

It is selected as the current baseline forecasting method. However, its negative R² score indicates that further improvement is required.

7. Limitations

The available dataset contains a limited number of observations.

Emission values fluctuate over time.

The models may not capture all emission patterns.

Further evaluation using additional real-world data is required.

8. Conclusion

Three forecasting methods were evaluated using MAE, RMSE and R². Moving Average achieved the lowest prediction errors among the evaluated models.

The comparison provides a baseline for improving the carbon emission forecasting system in future development.
