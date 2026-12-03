# Frontend Component Documentation

## Smart Carbon Tracker

### 1. Overview

The Smart Carbon Tracker frontend is developed using React. It provides the user interface for authentication, activity tracking, carbon emission monitoring, travel emission calculations, analytics, and recommendations.

The frontend is organized into reusable components, pages, and service modules.

---

### 2. Project Structure

The frontend source code is organized as follows:

```text
client/src/
├── components/
│   ├── ActivityTable.jsx
│   ├── BarChart.jsx
│   ├── Footer.jsx
│   ├── Navbar.jsx
│   ├── RecommendationBox.jsx
│   └── SummaryCard.jsx
├── pages/
│   ├── AddActivity.jsx
│   ├── Dashboard.jsx
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── Signup.jsx
│   └── TravelTracker.jsx
├── services/
│   ├── api.js
│   ├── authService.js
│   └── predictionService.js
├── App.js
├── App.css
├── index.css
└── index.js
```

---

### 3. Reusable Components

| Component         | Description                                                   |
| ----------------- | ------------------------------------------------------------- |
| ActivityTable     | Displays recorded user activities in a structured table       |
| BarChart          | Displays carbon emission data through graphical visualization |
| Footer            | Displays the footer section of the application                |
| Navbar            | Provides navigation between application sections              |
| RecommendationBox | Displays sustainability and emission-related recommendations  |
| SummaryCard       | Displays summarized information and numerical metrics         |

---

### 4. Application Pages

| Page          | Description                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------- |
| Home          | Landing page for the Smart Carbon Tracker application                                             |
| Login         | Provides user authentication through login                                                        |
| Signup        | Allows new users to register                                                                      |
| Dashboard     | Displays emission summaries, analytics, environmental information and other dashboard information |
| AddActivity   | Allows users to record carbon-emission-related activities                                         |
| TravelTracker | Provides travel route calculation, emission estimation and transport comparison functionality     |

---

### 5. Frontend Services

| Service              | Description                                   |
| -------------------- | --------------------------------------------- |
| api.js               | Handles API communication with the backend    |
| authService.js       | Handles authentication-related operations     |
| predictionService.js | Handles prediction-related service operations |

---

### 6. Application Integration

The React frontend communicates with the Node.js and Express backend through API service modules.

The frontend integration supports:

- User registration and login.
- Activity creation and management.
- Carbon emission calculations.
- Dashboard data retrieval.
- Analytics and visualization.
- Environmental information retrieval.
- Travel route calculation.
- Transport-mode comparison.
- Recommendations.

---

### 7. Technologies Used

- React.js
- JavaScript
- CSS
- Axios
- Chart.js
- REST APIs

---

### 8. Conclusion

The frontend is structured using reusable React components, application pages, and service modules. This modular organization improves maintainability and separates the user interface from API communication logic.

The frontend provides an integrated interface for users to monitor activities, track carbon emissions, explore travel alternatives, and access environmental information.

---

**Project:** Smart Carbon Tracker  
**Documentation:** Frontend Component Documentation
