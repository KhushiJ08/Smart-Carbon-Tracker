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

| Component | Technologies |
|---|---|
| Frontend | React.js, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Machine Learning | Python, Scikit-learn |
| Data Visualization | Chart.js |
| API Communication | Axios, REST APIs |
| Development Tools | VS Code, Postman, Git, GitHub |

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

The trained model processes these inputs and predicts the estimated carbon emission (kg CO₂).

The prediction module is implemented in Python using Scikit-learn and integrated with the Node.js backend, enabling predictions within the web application.

Three regression algorithms were trained and evaluated:

- Linear Regression
- Random Forest Regressor
- XGBoost Regressor

Based on experimental evaluation, Linear Regression achieved the best predictive performance and was selected as the deployment model because of its prediction accuracy, computational efficiency, and ease of integration.

## 6. Dataset Description

A synthetic carbon emission dataset consisting of **1,500 samples** was generated to train and evaluate the machine learning models.

The dataset simulates carbon-emitting activities based on three major sources.

### Input Features

| Feature | Range | Unit |
|---|---:|---|
| Transport | 5–50 | km/day |
| Electricity | 10–70 | kWh/month |
| Fuel | 2–40 | Liters/month |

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

Gaussian noise with a mean of 0 and standard deviation of approximately 2 was added to simulate measurement variations.

### Assumptions

- Transportation contributes approximately 35% of total emissions.
- Electricity consumption contributes approximately 45%.
- Fuel consumption contributes approximately 20%.
- User activities are assumed to be independent.
- The generated data represents simulated household carbon-emission patterns.

### Why 1,500 Samples?

A dataset containing 1,500 samples was selected to provide sufficient diversity for model training and evaluation while maintaining low computational cost.

### Data Splitting

The dataset was divided into:

- 80% training data
- 20% testing data

A fixed random seed (`random_state = 42`) was used to ensure reproducibility.

## 7. Model Evaluation

Three regression algorithms were evaluated using the following performance metrics:

- Mean Absolute Error (MAE)
- Root Mean Squared Error (RMSE)
- R² Score

### Experimental Results

| Model | MAE | RMSE | R² Score |
|---|---:|---:|---:|
| **Linear Regression** | **1.551** | **1.997** | **0.9544** |
| Random Forest Regressor | 1.765 | 2.266 | 0.9413 |
| XGBoost Regressor | 1.740 | 2.244 | 0.9424 |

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

The experimental results demonstrate that all three regression models achieved strong predictive performance on the generated dataset.

Linear Regression consistently outperformed the ensemble-based models by achieving the lowest prediction errors and highest R² score.

The Actual vs Predicted plot indicates strong agreement between observed and estimated values, while the Residual Plot illustrates the distribution of prediction errors.

Considering predictive performance and computational efficiency, Linear Regression was selected as the final deployment model.

## 9. Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js and npm
- Python 3
- MongoDB Atlas account
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/KhushiJ08/Smart-Carbon-Tracker.git
cd Smart-Carbon-Tracker
```

### Step 2: Backend Setup

```bash
cd Server
npm install
```

Configure the backend environment variables in a `.env` file.

Add the required MongoDB connection string, JWT secret, and other configuration values used by the backend.

Start the backend:

```bash
npm start
```

### Step 3: Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm start
```

### Step 4: AI/ML Setup

Navigate to the AI module:

```bash
cd ai
```

Install the required Python dependencies using the project's dependency file, if available.

The application requires the trained machine learning model and its associated prediction module.

**Note:** Refer to the actual dependency files and configuration in the repository when setting up the project.

## 10. Repository Structure

```text
Smart-Carbon-Tracker/
│
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
│
├── Server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── server.js
│
├── ai/
│   ├── model.py
│   ├── model.pkl
│   └── carbon_emissions_dataset.csv
│
├── docs/
│
├── README.md
└── .gitignore
```

*The structure above is representative; retain the actual filenames and folders present in the repository.*

## 11. Future Scope

- Improve prediction accuracy using larger and real-world datasets.
- Explore advanced machine learning and deep learning approaches.
- Introduce personalized sustainability recommendations.
- Enhance environmental analytics and visualization.
- Extend the application with additional emission sources.
- Improve mobile responsiveness and user experience.

## 12. Project Repository

**GitHub:** https://github.com/KhushiJ08/Smart-Carbon-Tracker

---

**Smart Carbon Tracker – Making Carbon Footprint Monitoring Smarter and More Accessible.** 🌍
