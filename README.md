# Smart Carbon Tracker 🌱

Smart Carbon Tracker is a web-based application designed to monitor, analyze, and estimate carbon emissions generated through daily activities. It helps users understand their carbon footprint through activity tracking, data visualization, machine learning-based prediction, environmental monitoring, and sustainable travel analysis.

## Project Overview

The application integrates web development, data analytics, environmental data APIs, and machine learning to provide an interactive platform for carbon-emission tracking and sustainability awareness.

## Features

- User registration and login.
- Activity tracking and management.
- Carbon emission calculation.
- Dashboard with emission summaries and visualizations.
- AI-based carbon emission prediction.
- Environmental monitoring.
- Weather information.
- Air-quality monitoring.
- Travel route calculation.
- Travel emission estimation.
- Transport-mode comparison.
- Sustainable travel recommendations.
- Travel history management.

## Technology Stack

### Frontend

- React.js
- JavaScript
- CSS
- Chart.js
- Axios

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

### Machine Learning

- Python
- Scikit-learn
- Linear Regression
- Random Forest Regressor
- XGBoost Regressor

### External Services

- Open-Meteo Weather API
- Open-Meteo Air Quality API
- OpenStreetMap Routing Machine (OSRM)

## Project Structure

```text
Smart Carbon Tracker/
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── App.js
│       ├── App.css
│       └── index.js
├── Server/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── server.js
│   └── package.json
├── ai/
├── docs/
├── screenshots/
└── README.md
```

## Application Modules

### 1. User Authentication

Users can register and log in to access the application.

### 2. Activity Tracking

Users can record and manage activities associated with carbon emissions.

### 3. Dashboard

The dashboard provides an overview of carbon emissions, summary metrics, visualizations, recent activities, and environmental information.

### 4. Carbon Emission Prediction

The machine learning module estimates carbon emissions based on activity-related input data.

### 5. Environmental Monitoring

The system retrieves and stores environmental information, including temperature, humidity, AQI, PM2.5, PM10, and weather conditions where available.

### 6. Travel Tracker

The Travel Tracker allows users to calculate routes, estimate travel emissions, compare transportation modes, and obtain sustainable travel recommendations.

---

# Smart Carbon Tracker 🌱

An AI-powered web application designed to monitor, analyze, and predict individual carbon emissions based on daily activities.

## 1. Project Overview

Smart Carbon Tracker is a web-based application that helps users understand and monitor their carbon footprint through activity tracking, environmental monitoring, and machine learning-based predictions.

The application allows users to record activities related to transportation, electricity, and fuel consumption. It calculates associated carbon emissions and presents the information through an interactive dashboard.

The project also integrates environmental information, travel emission calculations, and an AI/ML module to estimate carbon emissions.

## 2. Key Features

- **User Authentication:** Secure registration and login.
- **Activity Tracking:** Record and manage daily carbon-emitting activities.
- **Carbon Footprint Calculation:** Calculate emissions based on user activities.
- **Interactive Dashboard:** Visualize emission summaries and recent activities.
- **Travel Tracker:** Calculate travel distance and associated carbon emissions.
- **Transport Comparison:** Compare emissions across different transportation modes.
- **Environmental Monitoring:** Display weather and air-quality information.
- **AI-Based Predictions:** Predict carbon emissions using a trained machine learning model.
- **Emission Recommendations:** Provide suggestions to encourage sustainable activities.

## 3. Technology Stack

| Component          | Technologies                  |
| ------------------ | ----------------------------- |
| Frontend           | React.js, CSS                 |
| Backend            | Node.js, Express.js           |
| Database           | MongoDB Atlas                 |
| Machine Learning   | Python, Scikit-learn          |
| Data Visualization | Chart.js                      |
| API Communication  | Axios, REST APIs              |
| Development Tools  | VS Code, Postman, Git, GitHub |

## 4. System Architecture

The application follows a client-server architecture.

```text
              User
               |
               v
       React Frontend
               |
               v
        REST API Layer
               |
               v
       Node.js + Express
          /         \
         v           v
    MongoDB       Python AI
     Atlas         Module
         \           /
          \         /
           v       v
        Application
               |
               v
       Interactive Dashboard
```

The frontend communicates with the backend through REST APIs. MongoDB Atlas stores user information, activity records, and environmental and travel data. The Python machine learning module provides carbon emission predictions.

## 5. AI/ML Module

The Smart Carbon Tracker incorporates a Machine Learning module to estimate carbon emissions based on user activity data.

The prediction model accepts three input features:

- Transportation Usage
- Electricity Consumption
- Fuel Consumption

The trained model processes these inputs and predicts the estimated carbon emission (kg CO₂). The prediction module is implemented in Python using Scikit-learn and is integrated with the Node.js backend, enabling prediction functionality within the web application.

Three regression algorithms—Linear Regression, Random Forest Regressor, and XGBoost Regressor—were trained and evaluated using the generated dataset. Based on the experimental evaluation, Linear Regression achieved the best predictive performance and was therefore selected as the deployment model due to its accuracy, computational efficiency, and ease of integration with the web application.

## 6. Dataset Description

A synthetic carbon emission dataset consisting of **1,500 samples** was generated to train and evaluate the machine learning models used in Smart Carbon Tracker. The dataset simulates carbon-emitting activities based on three major sources of emissions.

### Input Features

| Feature     | Range | Unit         |
| ----------- | ----: | ------------ |
| Transport   |  5–50 | km/day       |
| Electricity | 10–70 | kWh/month    |
| Fuel        |  2–40 | Liters/month |

### Target Variable

**Predicted Carbon Emission (kg CO₂)**

The target carbon emission was generated using:

```text
Carbon Emission =
(0.35 × Transport)
+ (0.45 × Electricity)
+ (0.20 × Fuel)
+ Gaussian Noise
```

Gaussian noise with mean = 0 and standard deviation approximately 2 was added to simulate measurement variations.

### Assumptions

- Transportation contributes approximately 35% of total carbon emission.
- Electricity consumption contributes approximately 45%.
- Fuel consumption contributes approximately 20%.
- User activities are assumed to be independent.
- The generated data represents simulated carbon-emission patterns.

### Why 1,500 Samples?

A dataset size of 1,500 samples was selected to provide sufficient diversity for model training while maintaining low computational cost. The dataset supports evaluation of multiple regression algorithms while ensuring efficient model training and testing.

## Data Splitting

The dataset was divided into 80% training data and 20% testing data using a fixed random seed (`random_state = 42`) to ensure reproducibility.

## 7. Model Evaluation

Three regression algorithms were evaluated:

- Linear Regression
- Random Forest Regressor
- XGBoost Regressor

The following performance metrics were used:

- Mean Absolute Error (MAE)
- Root Mean Squared Error (RMSE)
- R² Score

### Experimental Results

| Model                   |       MAE |      RMSE |   R² Score |
| ----------------------- | --------: | --------: | ---------: |
| **Linear Regression**   | **1.551** | **1.997** | **0.9544** |
| Random Forest Regressor |     1.765 |     2.266 |     0.9413 |
| XGBoost Regressor       |     1.740 |     2.244 |     0.9424 |

The comparative evaluation demonstrates that all three regression models achieved high predictive accuracy.

Linear Regression produced the lowest prediction errors and the highest R² score. Therefore, it was selected as the final deployment model.

## 8. Model Visualization

### Model Comparison

![Model Comparison](ai/model_comparison.png)

**Figure 1.** Comparison of the evaluated regression models using the R² Score.

### Actual vs Predicted

![Actual vs Predicted](ai/actual_vs_predicted.png)

**Figure 2.** Comparison of actual and predicted carbon emission values using the Linear Regression model.

### Residual Plot

![Residual Plot](ai/residual_plot.png)

**Figure 3.** Residual error distribution of the Linear Regression model.

### Discussion

The experimental results demonstrate that all three regression models achieved strong predictive performance on the generated dataset. Linear Regression achieved the lowest prediction errors and the highest R² score.

The Model Comparison chart highlights its performance, while the Actual vs Predicted plot demonstrates agreement between observed and estimated values. The Residual Plot provides a visual representation of the model's prediction errors.

Considering predictive accuracy and computational efficiency, Linear Regression was selected as the final deployment model.

---

# API Documentation

The backend exposes REST APIs for authentication, activities, carbon calculations, analytics, recommendations, weather, air quality, environmental monitoring, and travel tracking.

Detailed endpoint documentation is available here:

- [API Integration Reference](docs/API_Integration_Reference.md)

# Frontend Documentation

The frontend is structured using reusable React components, pages, and service modules.

Detailed frontend component documentation is available here:

- [Frontend Component Documentation](docs/Frontend_Component_Documentation.md)

# Installation and Setup

## 1. Clone the Repository

```bash
git clone https://github.com/KhushiJ08/Smart-Carbon-Tracker.git
cd Smart-Carbon-Tracker
```

## 2. Install Frontend Dependencies

```bash
cd client
npm install
```

## 3. Install Backend Dependencies

Open another terminal:

```bash
cd Server
npm install
```

## 4. Environment Configuration

Configure the environment variables required by the backend.

Create a `.env` file inside the `Server` directory and configure the required values for:

- MongoDB connection
- JWT authentication
- Port configuration
- Any required external service configuration

Do not commit sensitive credentials to GitHub.

## 5. Run the Backend

From the `Server` directory:

```bash
npm start
```

## 6. Run the Frontend

From the `client` directory:

```bash
npm start
```

The frontend will generally run locally at:

```text
http://localhost:3000
```

The backend will generally run locally at:

```text
http://localhost:5000
```

---

# Deployment

### Frontend

https://smart-carbon-tracker.onrender.com

### Backend

https://smart-carbon-tracker-backend.onrender.com

---

# Health Check

The backend provides a health-check endpoint:

```text
GET /api/health
```

It returns a response indicating the backend API status.

---

# Repository

GitHub Repository:

https://github.com/KhushiJ08/Smart-Carbon-Tracker

---

# Documentation

The project's technical documentation is organized inside the `docs` directory, including:

- [API Integration Reference](docs/API_Integration_Reference.md)
- [Frontend Component Documentation](docs/Frontend_Component_Documentation.md)
- [AI Model Plan](docs/AI_Model_Plan.md)
- [Week 11 Functional Testing Report](docs/Week11_Functional_Testing_Report.md)

---

# License

Refer to the repository's LICENSE file for licensing information.

## Week 8 – Advanced Data Visualization and Analytics

Week 8 extends the Smart Carbon Tracker dashboard into an interactive sustainability analytics platform. It focuses on analysing historical activity data, identifying major emission sources, comparing emission patterns, and generating downloadable reports.

### Features

- Daily, weekly, and monthly carbon emission trends.
- Category-wise emission analysis.
- Activity-wise emission analysis and top five emission-generating activities.
- Current versus previous period comparison.
- Preliminary sustainability score.
- Date range and category filtering.
- CSV carbon footprint report generation.
- Historical emission analysis using authenticated user activity records.

### Analytics Documentation

The following documentation is available in the `docs` folder:

- `Analytics_API_Documentation.md` – Backend analytics API details.
- `Analytics_Methodology.md` – Emission aggregation and sustainability score methodology.
- `Week8_Analytics_Testing_Report.md` – Testing scenarios and validation results.

### Technology Stack

- React.js
- Node.js and Express.js
- MongoDB Atlas
- Chart.js
- Axios
- JWT Authentication

### Units and Calculation

Carbon emissions are represented in kg CO2e. Daily, weekly, and monthly analytics are calculated from recorded activity data. Category contributions and period comparisons are calculated using emission totals.

The sustainability score is a preliminary project-level indicator and is not an officially certified environmental rating.

### Future Scope

The structured historical activity data will support future carbon emission prediction and intelligent recommendation modules.
