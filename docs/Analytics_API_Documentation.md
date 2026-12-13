# Analytics API Documentation

## 1. Overview

The Smart Carbon Tracker Analytics API provides carbon-emission analysis for authenticated users.

It supports:

- Total emission calculation.
- Category-wise emission analysis.
- Daily, weekly and monthly emission trends.
- Weekly and monthly comparisons.
- Activity insights.
- Top emission-generating activities.
- Personalized recommendations.
- Preliminary sustainability score.
- CSV report generation.

Base API route:

`/api/analytics`

## 2. Authentication

All analytics endpoints require JWT authentication.

Include the token in the request header:

```http
Authorization: Bearer <JWT_TOKEN>
```

Example:

```http
GET /api/analytics/total
Authorization: Bearer <JWT_TOKEN>
```

The backend retrieves analytics data using the authenticated user's ID.

## 3. Base URL

Local development:

`http://localhost:5000/api/analytics`

Deployed backend:

`https://smart-carbon-tracker-backend.onrender.com/api/analytics`

## 4. Common Query Parameters

The following parameters are supported by endpoints using the shared activity retrieval function.

| Parameter | Type   | Description                         |
| --------- | ------ | ----------------------------------- |
| startDate | Date   | Start date for filtering activities |
| endDate   | Date   | End date for filtering activities   |
| category  | String | Filters activities by category      |

Example:

```http
GET /api/analytics/category?startDate=2026-12-01&endDate=2026-12-13&category=Transport
```

The backend uses the `createdAt` timestamp for date filtering.

The end date includes records through 23:59:59.999.

The comparison endpoint uses its own date ranges and does not currently support these shared filters.

## 5. API Endpoints

### 5.1 Total Emission

**Endpoint:** `/total`

**Method:** GET

Returns the total carbon emissions and activity count.

Example:

```http
GET /api/analytics/total
```

Response:

```json
{
  "total": 125.75,
  "unit": "kg CO2e",
  "activityCount": 12
}
```

### 5.2 Category-wise Emission

**Endpoint:** `/category`

**Method:** GET

Returns emission totals and percentage contributions for different categories.

Example:

```http
GET /api/analytics/category
```

Response:

```json
{
  "total": 125.75,
  "categories": [
    {
      "category": "Transport",
      "emission": 75.45,
      "percentage": 60
    },
    {
      "category": "Electricity",
      "emission": 50.3,
      "percentage": 40
    }
  ]
}
```

### 5.3 Emission Trends

**Endpoint:** `/trends`

**Method:** GET

Provides historical emission trends.

Query parameter:

| Parameter | Description              |
| --------- | ------------------------ |
| period    | daily, weekly or monthly |

Examples:

```http
GET /api/analytics/trends?period=daily
GET /api/analytics/trends?period=weekly
GET /api/analytics/trends?period=monthly
```

Response:

```json
{
  "period": "daily",
  "labels": ["2026-12-10", "2026-12-11", "2026-12-12"],
  "values": [12.5, 18.25, 9.75],
  "unit": "kg CO2e"
}
```

Daily labels use `YYYY-MM-DD`.

Weekly labels represent the Sunday starting the week.

Monthly labels use `YYYY-MM`.

### 5.4 Period Comparison

**Endpoint:** `/comparison`

**Method:** GET

Compares emissions between the current and previous periods.

Examples:

```http
GET /api/analytics/comparison?period=weekly
GET /api/analytics/comparison?period=monthly
```

Response:

```json
{
  "period": "weekly",
  "currentTotal": 45.5,
  "previousTotal": 52.25,
  "percentageChange": -12.92,
  "message": "Emissions decreased"
}
```

The values shown are illustrative.

Percentage change is calculated as:

`((Current Total - Previous Total) / Previous Total) × 100`

If the previous-period total is zero, the API returns `null` for percentage change.

Weekly comparison uses the current Sunday-to-date period and the preceding Sunday-to-Saturday week.

Monthly comparison uses the current month-to-date and the previous complete calendar month.

### 5.5 Analytics Insights

**Endpoint:** `/insights`

**Method:** GET

Returns:

- Total emissions.
- Activity count.
- Average emission per activity.
- Most-used category.
- Highest-emission day.
- Category emission totals.

Example response:

```json
{
  "totalEmission": 125.75,
  "activityCount": 12,
  "averageEmission": 10.48,
  "mostUsedCategory": "Transport",
  "highestEmissionDay": {
    "date": "2026-12-12",
    "emission": 28.5
  },
  "categoryEmission": {
    "Transport": 75.45,
    "Electricity": 50.3
  }
}
```

The values shown are illustrative.

### 5.6 Top Activities

**Endpoint:** `/top-activities`

**Method:** GET

Returns up to five activities with the highest total emissions.

Example response:

```json
{
  "topActivities": [
    {
      "activity": "Car Travel",
      "emission": 45.5
    },
    {
      "activity": "Electricity",
      "emission": 32.25
    }
  ]
}
```

The values shown are illustrative.

### 5.7 Recommendations

**Endpoint:** `/recommendations`

**Method:** GET

Provides recommendations based on transport, electricity and fuel emissions.

Example response:

```json
{
  "transport": 60,
  "electricity": 30,
  "fuel": 10,
  "total": 100,
  "recommendations": [
    {
      "category": "Transport",
      "tip": "Use public transport or carpool",
      "reduction": "10-20%"
    }
  ]
}
```

The values shown are illustrative.

The backend generates recommendations based on category contribution thresholds.

### 5.8 Sustainability Score

**Endpoint:** `/score`

**Method:** GET

Returns a preliminary sustainability score based on average daily emissions.

Example response:

```json
{
  "score": 80,
  "totalEmission": 25.5,
  "averageDailyEmission": 3.64,
  "periodDays": 7,
  "unit": "kg CO2e/day",
  "message": "Preliminary project-level sustainability score. Not a certified environmental rating."
}
```

The values shown are illustrative.

If there is insufficient activity or date information, the score is returned as `null`.

### 5.9 CSV Report

**Endpoint:** `/report`

**Method:** GET

Downloads the authenticated user's activity data as a CSV file.

Example:

```http
GET /api/analytics/report
```

Optional filters:

```http
GET /api/analytics/report?startDate=2026-12-01&endDate=2026-12-13&category=Transport
```

The CSV contains:

| Column             | Description            |
| ------------------ | ---------------------- |
| Date               | Activity creation date |
| Category           | Activity category      |
| Activity           | Activity name          |
| Emission (kg CO2e) | Recorded emission      |

The response uses:

`Content-Type: text/csv; charset=utf-8`

The downloaded filename is:

`carbon-emission-report.csv`

If no activity records are available, the endpoint returns HTTP 404.

## 6. HTTP Status Codes

| Status Code | Description                           |
| ----------- | ------------------------------------- |
| 200         | Request successful                    |
| 400         | Invalid request or calculation error  |
| 401         | Authentication required or invalid    |
| 404         | No activity data available for report |

Error responses contain a JSON message.

Example:

```json
{
  "message": "Invalid start date"
}
```

## 7. Data Processing

The analytics APIs use the authenticated user's activity records from MongoDB.

Important implementation details:

- Emissions are calculated in kg CO2e.
- Daily, weekly and monthly trends use summed emissions.
- Weekly periods start on Sunday.
- Date filtering uses `createdAt`.
- Category analysis calculates percentage contribution.
- The top activities endpoint returns up to five groups.
- The sustainability score uses predefined project-level thresholds.
- CSV reports contain activity dates, categories, names and emission values.

## 8. Security

- JWT authentication is required for analytics endpoints.
- Analytics queries are restricted to the authenticated user's records.
- Database credentials and API keys must not be committed to GitHub.
- Environment variables should be stored securely in `.env` files.

## 9. Conclusion

The Analytics API connects the Smart Carbon Tracker frontend with the backend analytics controller and MongoDB database.

It enables users to monitor carbon emissions, analyze historical trends, compare emission periods, identify major emission sources, receive recommendations and download activity reports.

This documentation reflects the current backend implementation. It should be updated whenever API routes, response structures or calculation methods change.
