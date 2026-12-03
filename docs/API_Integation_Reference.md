# API Integration Reference

## Smart Carbon Tracker

### 1. Overview

Smart Carbon Tracker provides REST APIs through a Node.js and Express backend. These APIs support user authentication, activity tracking, carbon emission calculations, analytics, environmental monitoring, travel tracking, and recommendations.

**Backend URL:** `https://smart-carbon-tracker-backend.onrender.com`

**Local Backend:** `http://localhost:5000`

All API responses use JSON where applicable.

---

### 2. Authentication APIs

| Method | Endpoint              | Description         |
| ------ | --------------------- | ------------------- |
| POST   | `/api/users/register` | Register a new user |
| POST   | `/api/users/login`    | Authenticate a user |

---

### 3. Carbon APIs

| Method | Endpoint              | Description                |
| ------ | --------------------- | -------------------------- |
| POST   | `/api/carbon/predict` | Calculate carbon emissions |

---

### 4. Activity APIs

| Method | Endpoint                  | Authentication | Description                             |
| ------ | ------------------------- | -------------- | --------------------------------------- |
| POST   | `/api/activities/add`     | Required       | Add a new activity                      |
| GET    | `/api/activities/`        | Not required   | Retrieve all activities                 |
| GET    | `/api/activities/:userId` | Required       | Retrieve activities for a specific user |
| PUT    | `/api/activities/:id`     | Required       | Update an activity                      |
| DELETE | `/api/activities/:id`     | Required       | Delete an activity                      |

---

### 5. Analytics APIs

| Method | Endpoint                         | Description                       |
| ------ | -------------------------------- | --------------------------------- |
| GET    | `/api/analytics/insights`        | Retrieve analytical insights      |
| GET    | `/api/analytics/total`           | Retrieve total carbon emissions   |
| GET    | `/api/analytics/category`        | Retrieve category-wise emissions  |
| GET    | `/api/analytics/trends`          | Retrieve emission trends          |
| GET    | `/api/analytics/comparison`      | Retrieve emission comparison data |
| GET    | `/api/analytics/recommendations` | Retrieve recommendations          |
| GET    | `/api/analytics/predict`         | Return a placeholder prediction   |

**Note:** The `/predict` endpoint in analytics currently returns a dummy prediction value of 120 with confidence marked as High.

---

### 6. Recommendation APIs

| Method | Endpoint                | Description                          |
| ------ | ----------------------- | ------------------------------------ |
| POST   | `/api/recommendations/` | Generate or retrieve recommendations |

---

### 7. Weather APIs

| Method | Endpoint             | Description                      |
| ------ | -------------------- | -------------------------------- |
| GET    | `/api/weather/:city` | Retrieve weather data for a city |

---

### 8. Air Quality APIs

| Method | Endpoint                 | Description                          |
| ------ | ------------------------ | ------------------------------------ |
| GET    | `/api/air-quality/:city` | Retrieve air-quality data for a city |

---

### 9. Environmental Data APIs

| Method | Endpoint                                          | Description                                                  |
| ------ | ------------------------------------------------- | ------------------------------------------------------------ |
| GET    | `/api/environment/update/:city`                   | Fetch and save environmental data for a city                 |
| POST   | `/api/environment/update-by-location`             | Fetch and save data using geographic coordinates             |
| GET    | `/api/environment/latest/:city`                   | Retrieve the latest environmental record                     |
| GET    | `/api/environment/weekly/:city`                   | Retrieve environmental data from the last seven days         |
| GET    | `/api/environment/monthly/:city`                  | Retrieve environmental data from the last thirty days        |
| GET    | `/api/environment/trend-data/:city`               | Retrieve average environmental trends                        |
| GET    | `/api/environment/compare-aqi?cities=City1,City2` | Compare AQI and other environmental data for multiple cities |

---

### 10. Travel APIs

| Method | Endpoint                     | Authentication | Description                                  |
| ------ | ---------------------------- | -------------- | -------------------------------------------- |
| POST   | `/api/travel/route`          | Not required   | Calculate a route between two locations      |
| POST   | `/api/travel/calculate`      | Not required   | Calculate travel emissions                   |
| POST   | `/api/travel/compare`        | Not required   | Compare emissions for transport modes        |
| POST   | `/api/travel/recommendation` | Not required   | Generate sustainable travel recommendations  |
| POST   | `/api/travel/`               | Required       | Save a travel record                         |
| GET    | `/api/travel/history`        | Required       | Retrieve authenticated user's travel history |

---

### 11. System APIs

| Method | Endpoint      | Description                     |
| ------ | ------------- | ------------------------------- |
| GET    | `/api/health` | Check backend status            |
| GET    | `/`           | Display backend running message |

The health endpoint returns a status indicating whether the API server is running.

---

### 12. Error Handling

The backend implements error handling for invalid requests and server-side failures.

Common HTTP status codes:

| Status Code | Meaning                             |
| ----------- | ----------------------------------- |
| 200         | Successful request                  |
| 201         | Resource successfully created       |
| 400         | Invalid request or validation error |
| 401         | Unauthorized request                |
| 404         | Route or resource not found         |
| 500         | Internal server error               |
| 503         | Service temporarily unavailable     |

---

### 13. Authentication

Protected endpoints use authentication middleware to verify the user's authentication token before allowing access to restricted operations.

Authentication is applied to selected activity and travel endpoints.

---

### 14. Technology Stack

- React
- Node.js
- Express.js
- MongoDB
- Mongoose
- REST APIs
- JWT-based authentication
- Axios
- Python-based machine learning module

---

### 15. API Integration Summary

The frontend communicates with the backend using REST APIs. API integration supports user authentication, activity management, carbon emission calculations, analytics, environmental information, travel tracking, and recommendations.

The backend also integrates with external services for environmental information and route calculation.

---

**Project:** Smart Carbon Tracker  
**Repository:** GitHub  
**Documentation:** Week 7 API Integration Reference
