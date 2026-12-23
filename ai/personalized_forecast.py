import sys
import json
from datetime import date, timedelta

try:
    history = json.load(sys.stdin)

    if not isinstance(history, list) or len(history) < 7:
        raise ValueError("At least 7 recorded days are required")

    history = sorted(history, key=lambda item: item["date"])

    values = []

    for item in history:
        emission = float(item["emission"])

        if emission < 0:
            raise ValueError("Emission values cannot be negative")

        values.append(emission)

    previous_total = sum(values[-7:])
    predictions = []

    for _ in range(7):
        recent_values = values[-7:]
        predicted = sum(recent_values) / len(recent_values)
        predicted = max(0, predicted)

        predictions.append(predicted)
        values.append(predicted)

    predicted_total = sum(predictions)
    average_daily = predicted_total / 7

    percentage_change = (
        ((predicted_total - previous_total) / previous_total) * 100
        if previous_total > 0 else 0
    )

    if percentage_change > 0:
        trend = "Increasing"
    elif percentage_change < 0:
        trend = "Decreasing"
    else:
        trend = "Stable"

    start_date = date.today() + timedelta(days=1)

    daily_forecast = []

    for index, value in enumerate(predictions):
        daily_forecast.append({
            "date": (start_date + timedelta(days=index)).isoformat(),
            "predicted_emission": round(value, 2)
        })

    result = {
        "success": True,
        "data_source": "user_mongodb_activity",
        "model": "7-Day Moving Average",
        "forecast_period": "Next 7 Days",
        "previous_week_emissions": round(previous_total, 2),
        "predicted_week_emissions": round(predicted_total, 2),
        "average_daily_predicted_emissions": round(average_daily, 2),
        "expected_change_percent": round(percentage_change, 2),
        "trend": trend,
        "daily_forecast": daily_forecast
    }

    print(json.dumps(result))

except Exception as error:
    print(json.dumps({
        "success": False,
        "message": str(error)
    }))
    sys.exit(1)