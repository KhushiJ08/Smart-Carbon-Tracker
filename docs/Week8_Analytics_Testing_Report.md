# Week 8 – Analytics Testing Report

## Smart Carbon Tracker 2.0

### 1. Introduction

This report documents the functional testing and validation of the advanced analytics features developed during Week 8 of the Smart Carbon Tracker project.

The testing focuses on emission calculations, historical trends, category analysis, dynamic filters, period comparisons, sustainability scoring, report generation, user-specific data access, and dashboard refresh functionality.

### 2. Testing Environment

| Component      | Technology             |
| -------------- | ---------------------- |
| Frontend       | React.js               |
| Backend        | Node.js and Express.js |
| Database       | MongoDB Atlas          |
| Visualization  | Chart.js               |
| API Testing    | Postman                |
| Browser        | Google Chrome          |
| Local Frontend | http://localhost:3000  |
| Local Backend  | http://localhost:5000  |

### 3. Test Cases

Note: Actual results and final statuses must be filled in after performing each test. Tests are initially marked Pending to avoid reporting unverified results.

#### Test Case 1 – Daily Emission Calculation

**Input:** Activities recorded on multiple days.

**Expected Result:** Daily emission totals should be calculated correctly and displayed in the daily trend visualization.

**Actual Result:** To be recorded after testing.

**Status:** Pending

#### Test Case 2 – Category-wise Emission Breakdown

**Input:**

- Transport = 20 kg CO2e
- Energy = 10 kg CO2e
- Lifestyle = 5 kg CO2e

**Expected Result:**

- Transport = 57.14%
- Energy = 28.57%
- Lifestyle = 14.29%

**Actual Result:** To be recorded after testing.

**Status:** Pending

#### Test Case 3 – Date Range Filter

**Input:** Select the last 7 days.

**Expected Result:** Only activity records within the selected date range should be displayed, and relevant analytics should update accordingly.

**Actual Result:** To be recorded after testing.

**Status:** Pending

#### Test Case 4 – Category Filter

**Input:** Select Transport category.

**Expected Result:** Only transport-related emissions should be displayed.

**Actual Result:** To be recorded after testing.

**Status:** Pending

#### Test Case 5 – Period Comparison

**Input:**

- Current period = 40 kg CO2e
- Previous period = 50 kg CO2e

**Expected Result:** The system should calculate a 20% decrease in emissions.

**Actual Result:** To be recorded after testing.

**Status:** Pending

#### Test Case 6 – No Historical Data

**Input:** A newly registered user with no recorded activities.

**Expected Result:** The dashboard should display an appropriate message indicating insufficient data instead of misleading charts or results.

**Actual Result:** To be recorded after testing.

**Status:** Pending

#### Test Case 7 – Invalid Activity Data

**Input:** Activity record containing a missing emission value or invalid date.

**Expected Result:** Invalid records should be handled appropriately without causing the analytics module to crash.

**Actual Result:** To be recorded after testing.

**Status:** Pending

#### Test Case 8 – CSV Report Download

**Input:** Select a date range and download the carbon emission report.

**Expected Result:** The CSV report should download successfully and contain only the authenticated user's records within the selected period.

**Actual Result:** To be recorded after testing.

**Status:** Pending

#### Test Case 9 – User Data Isolation

**Input:** Log in using two different authenticated user accounts.

**Expected Result:** Each user should access only their own activity records and analytics.

**Actual Result:** To be recorded after testing.

**Status:** Pending

#### Test Case 10 – Dashboard Refresh

**Input:** Add a new activity and refresh the dashboard using the refresh functionality.

**Expected Result:** Relevant emission totals and charts should reflect the newly recorded activity without requiring a full-page reload.

**Actual Result:** To be recorded after testing.

**Status:** Pending

### 4. Testing Summary

| Test Category          | Total Test Cases | Passed | Failed | Pending |
| ---------------------- | ---------------: | -----: | -----: | ------: |
| Analytics Calculations |                2 |      0 |      0 |       2 |
| Filters                |                2 |      0 |      0 |       2 |
| Period Comparison      |                1 |      0 |      0 |       1 |
| Data Validation        |                2 |      0 |      0 |       2 |
| Report Generation      |                1 |      0 |      0 |       1 |
| User Isolation         |                1 |      0 |      0 |       1 |
| Dashboard Refresh      |                1 |      0 |      0 |       1 |
| **Total**              |           **10** |  **0** |  **0** |  **10** |

### 5. Issues and Observations

The following areas require verification during testing:

1. Accuracy of daily, weekly, and monthly emission aggregation.
2. Correct calculation of category contribution percentages.
3. Backend integration of date and category filters.
4. Accuracy of current-versus-previous period comparisons.
5. Handling of missing or invalid activity data.
6. Correct generation of CSV reports.
7. User-specific data access and authentication.
8. Dashboard updates without a complete page reload.

### 6. Conclusion

The Week 8 testing plan covers the major analytics functionalities of Smart Carbon Tracker 2.0.

The testing process will help verify the correctness of historical emission analysis, category-wise breakdowns, filtering, comparative analytics, sustainability scoring, and report generation.

Final test results will be documented after executing the test cases and validating the actual application behaviour.
