# Analytics Methodology

## 1. Purpose

This document explains how Smart Carbon Tracker calculates and presents carbon-emission analytics using the activity records stored for each authenticated user.

All emission values are reported in **kg CO2e (kilograms of carbon dioxide equivalent)**.

## 2. Data Source and Filtering

Analytics are calculated using records stored in the MongoDB `Activity` collection.

Each analytics query is restricted to the authenticated user's records. The controller obtains the user ID from the authenticated request (`req.user.userId` or `req.user._id`).

The shared activity retrieval function supports the following optional query parameters:

- `startDate`: Includes records from the specified start date.
- `endDate`: Includes records through the specified end date (23:59:59.999).
- `category`: Includes records matching the specified category. `All` means no category restriction.

Date filtering is performed using the MongoDB `createdAt` timestamp. Records are sorted in ascending order of creation date.

Invalid date values produce an error response.

## 3. Total Emissions

Total emissions are calculated by adding the emission values of all selected activity records.

**Formula:**

Total Emission = Sum of emissions of all selected activities

Where:

- Each activity has an emission value.
- All values are assumed to use kg CO2e.
- Missing or non-numeric emission values are treated as zero.

The API returns:

- Total emission.
- Unit (`kg CO2e`).
- Number of activity records.

The total is rounded to two decimal places.

## 4. Daily, Weekly and Monthly Trends

The trends endpoint groups activity emissions according to each record's `createdAt` timestamp.

The emissions within each group are added together. They are not averaged.

### 4.1 Daily Trend

Activities created on the same calendar date are grouped together.

**Formula:**

Daily Emission = Sum of emissions of all activities recorded on that date.

The date label is displayed in `YYYY-MM-DD` format.

### 4.2 Weekly Trend

The controller considers Sunday as the beginning of the week.

For every activity, its date is moved back to the Sunday of that week. All activities belonging to the same week are grouped together.

**Formula:**

Weekly Emission = Sum of emissions of all activities recorded during that week.

The weekly label represents the starting Sunday in `YYYY-MM-DD` format.

### 4.3 Monthly Trend

Activities are grouped according to their calendar year and month.

**Formula:**

Monthly Emission = Sum of emissions of all activities recorded during that month.

The monthly label is displayed in `YYYY-MM` format.

The API returns sorted labels and their corresponding emission totals, rounded to two decimal places.

## 5. Category-wise Emission Contribution

The category analytics endpoint groups activity records according to their category.

For each category, the emissions of all activities belonging to that category are added together.

**Formula:**

Category Emission = Sum of emissions of activities belonging to that category.

The percentage contribution is calculated as:

Category Contribution (%) = (Category Emission / Total Emission) × 100

If total emissions are zero, the category percentage is returned as zero to avoid division by zero.

The API returns:

- Category name.
- Total emission for that category.
- Percentage contribution.

All values are rounded to two decimal places.

If a category is missing, it is grouped under `other`.

## 6. Top Emission-generating Activities

The activity analysis endpoint identifies the activities contributing the highest emissions.

Activities are grouped using the first available field in this order:

1. `activityType`
2. `activity`
3. `type`
4. `name`
5. `category`
6. `Other`, if no activity name is available.

The emissions of activities belonging to the same group are added together.

The groups are sorted in descending order of emissions, and the API returns the top five activities.

## 7. Current versus Previous Period Comparison

The comparison endpoint supports weekly and monthly comparisons.

### 7.1 Weekly Comparison

- Current period: From Sunday at 00:00 of the current week until the time of the request.
- Previous period: The immediately preceding Sunday-to-Saturday week.

### 7.2 Monthly Comparison

- Current period: From the first day of the current month until the time of the request.
- Previous period: The complete calendar month immediately before the current month.

For both comparisons, the current and previous emission totals are calculated by adding the matching activity emissions.

**Percentage Change Formula:**

Percentage Change = ((Current Total - Previous Total) / Previous Total) × 100

Interpretation:

- Positive percentage: Emissions increased.
- Negative percentage: Emissions decreased.
- Zero percentage: Emissions remained unchanged.

If the previous-period total is zero, the API returns `percentageChange: null` and the message:

`No previous-period data available for comparison`

This prevents division by zero.

**Implementation Note:** The current comparison controller uses the authenticated user's ID and its own period date ranges. Unlike the shared activity retrieval function, it does not currently apply the `startDate`, `endDate`, or `category` query parameters.

## 8. Preliminary Sustainability Score

The sustainability score is calculated using the activity records returned by the shared user-specific activity retrieval function.

The controller performs the following steps:

1. Calculates the total emissions of the selected activity records.
2. Identifies the earliest and latest valid `createdAt` timestamps.
3. Calculates the number of days between these timestamps, including the period's endpoints, with a minimum of one day.
4. Calculates average daily emissions.
5. Assigns a score according to predefined emission thresholds.

**Formula:**

Average Daily Emission = Total Emission / Number of Days

### Score Calculation

| Average Daily Emission (kg CO2e/day) | Score |
| ------------------------------------ | ----: |
| 0 to 2 (inclusive)                   |   100 |
| Above 2 to 5 (inclusive)             |    80 |
| Above 5 to 10 (inclusive)            |    60 |
| Above 10 to 20 (inclusive)           |    40 |
| Above 20                             |    20 |

The API returns:

- Sustainability score.
- Total emission.
- Average daily emission.
- Number of days.
- Unit (`kg CO2e/day`).

If no activity records or valid date information are available, the API returns a null score with an explanatory message.

**Important Limitation:** This is a preliminary project-defined score based on fixed thresholds. It is not a certified environmental rating or a scientifically validated personal sustainability standard.

The score depends on the selected activity records and the time span between their earliest and latest creation timestamps.

## 9. CSV Report Generation

The report endpoint generates a downloadable CSV file containing the authenticated user's activity records.

The report includes:

- Date (derived from `createdAt`).
- Category.
- Activity name.
- Emission (`kg CO2e`).

The activity name uses the same fallback order as the activity analysis.

Emission values are formatted to two decimal places.

The CSV generation process:

- Adds column headings.
- Quotes CSV fields.
- Escapes quotation marks inside field values.
- Uses UTF-8 encoding.
- Adds a byte-order mark for improved compatibility with spreadsheet applications.

If no activity records are available, the endpoint returns a 404 response with an appropriate message.

The shared activity retrieval function applies the `startDate`, `endDate`, and `category` parameters to the report.

## 10. Assumptions and Limitations

The analytics system uses the following assumptions:

1. All activity emission values are assumed to be stored in kg CO2e.
2. Analytics calculations use `createdAt` timestamps rather than the separate activity `date` field.
3. Daily and monthly grouping uses JavaScript date values and ISO date labels.
4. Weekly periods begin on Sunday.
5. Weekly and monthly emission values are calculated by summing activity records, not by averaging daily totals.
6. The monthly comparison is month-to-date versus the previous complete calendar month. These periods may have different lengths.
7. The comparison endpoint does not currently accept the shared date and category filters.
8. Missing or non-numeric emission values are treated as zero.
9. Missing category values are represented as `other`.
10. If the previous-period emission total is zero, percentage change is returned as null.
11. The sustainability score uses fixed project-defined thresholds and should be treated as indicative only.
12. Consistent server and database timezone handling is important to avoid incorrect date grouping.

Weather and air-quality readings provide environmental context. They are not directly included in the personal activity-emission calculations described in this document.

## 11. Data Privacy and Security

Analytics queries are restricted to the authenticated user's activity records using the user ID obtained through authentication middleware.

The comparison endpoint also retrieves records using the authenticated user's ID.

All analytics endpoints should continue to use authentication middleware to prevent unauthorized access.

Database credentials, API keys, JWT secrets, and `.env` files must not be uploaded to the public GitHub repository.

## 12. Implementation Reference

This document describes the current implementation of the Smart Carbon Tracker analytics controller.

It covers the implemented aggregation methods, date handling, category analysis, period comparisons, sustainability score, and CSV report generation.

If the backend calculation logic or date-handling approach changes in the future, this documentation should also be updated to reflect those changes.
