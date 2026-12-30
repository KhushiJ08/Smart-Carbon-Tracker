import "./Dashboard.css";
import { useEffect, useState, useRef } from "react";
import axios from "axios";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

import { Line } from "react-chartjs-2";

import Navbar from "../components/Navbar";
import SummaryCard from "../components/SummaryCard";
import ActivityTable from "../components/ActivityTable";
import RecommendationBox from "../components/RecommendationBox";
import BarChart from "../components/BarChart";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
);

const API =
  process.env.NODE_ENV === "development"
    ? "http://localhost:5000"
    : "https://smart-carbon-tracker-backend.onrender.com";

const TRAVEL_API = API;

export default function Dashboard() {
  const loadAnalyticsRef = useRef(null);
  const [activities, setActivities] = useState([]);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [filteredActivities, setFilteredActivities] = useState([]);

  const [categoryAnalytics, setCategoryAnalytics] = useState([]);
  const [topActivities, setTopActivities] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [carbonScore, setCarbonScore] = useState(null);
  const [weeklyComparison, setWeeklyComparison] = useState(null);
  const [monthlyComparison, setMonthlyComparison] = useState(null);

  const [dailyTrends, setDailyTrends] = useState({
    labels: [],
    values: [],
  });

  const [weeklyTrends, setWeeklyTrends] = useState({
    labels: [],
    values: [],
  });

  const [monthlyTrends, setMonthlyTrends] = useState({
    labels: [],
    values: [],
  });

  const [todayEmission, setTodayEmission] = useState(0);
  const [weekEmission, setWeekEmission] = useState(0);
  const [prediction, setPrediction] = useState("--");
  const [weeklyForecast, setWeeklyForecast] = useState(null);
  const [forecastLoading, setForecastLoading] = useState(true);
  const [forecastError, setForecastError] = useState("");
  const [energyForecast, setEnergyForecast] = useState(null);
  const [energyForecastLoading, setEnergyForecastLoading] = useState(true);
  const [energyForecastError, setEnergyForecastError] = useState("");

  const [transportForm, setTransportForm] = useState({
    Make: "TOYOTA",
    Model: "COROLLA",
    "Vehicle Class": "COMPACT",
    "Engine Size(L)": "1.8",
    Cylinders: "4",
    Transmission: "AV",
    "Fuel Type": "X",
    "Fuel Consumption City (L/100 km)": "8.0",
    "Fuel Consumption Hwy (L/100 km)": "6.0",
    "Fuel Consumption Comb (L/100 km)": "7.1",
    "Fuel Consumption Comb (mpg)": "40",
  });
  const [transportPrediction, setTransportPrediction] = useState(null);
  const [transportLoading, setTransportLoading] = useState(false);
  const [transportError, setTransportError] = useState("");

  const foodProducts = [
    "Wheat & Rye (Bread)", "Maize (Meal)", "Barley (Beer)", "Oatmeal",
    "Rice", "Potatoes", "Cassava", "Cane Sugar", "Beet Sugar",
    "Other Pulses", "Peas", "Nuts", "Groundnuts", "Soymilk", "Tofu",
    "Soybean Oil", "Palm Oil", "Sunflower Oil", "Rapeseed Oil", "Olive Oil",
    "Tomatoes", "Onions & Leeks", "Root Vegetables", "Brassicas",
    "Other Vegetables", "Citrus Fruit", "Bananas", "Apples",
    "Berries & Grapes", "Wine", "Other Fruit", "Coffee", "Dark Chocolate",
    "Beef (beef herd)", "Beef (dairy herd)", "Lamb & Mutton", "Pig Meat",
    "Poultry Meat", "Milk", "Cheese", "Eggs", "Fish (farmed)",
    "Shrimps (farmed)"
  ];
  const [foodProduct, setFoodProduct] = useState("Beef (beef herd)");
  const [foodQuantity, setFoodQuantity] = useState("0.5");
  const [foodPrediction, setFoodPrediction] = useState(null);
  const [foodLoading, setFoodLoading] = useState(false);
  const [foodError, setFoodError] = useState("");

  const [todayTravelEmission, setTodayTravelEmission] = useState(0);
  const [weeklyTravelEmission, setWeeklyTravelEmission] = useState(0);
  const [mostUsedTransport, setMostUsedTransport] = useState("--");
  const [potentialReduction, setPotentialReduction] = useState(0);

  // =====================================================
  // ENVIRONMENTAL DATA
  // =====================================================

  const [environment, setEnvironment] = useState(null);
  const [environmentHistory, setEnvironmentHistory] = useState([]);

  const [city, setCity] = useState("Detecting location...");
  const [locationError, setLocationError] = useState("");

  // =====================================================
  // AQI CITY COMPARISON
  // =====================================================

  const [aqiComparison, setAqiComparison] = useState([]);
  const [comparisonLoading, setComparisonLoading] = useState(true);

  const goal = 15;

  // =====================================================
  // MAIN EFFECT
  // =====================================================

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
      window.location.href = "/login";
      return;
    }

    // =====================================================
    // LOAD CARBON ACTIVITY DATA
    // =====================================================

    const loadActivities = async () => {
      try {
        const response = await axios.get(`${API}/api/activities/${user._id}`, {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });

        const data = response.data || [];

        setActivities(data);
        setFilteredActivities(data);

        // -------------------------------------------------
        // TOTAL WEEKLY EMISSION
        // -------------------------------------------------

        const total = data.reduce(
          (sum, item) => sum + Number(item.emission || 0),
          0,
        );

        setWeekEmission(total);

        // -------------------------------------------------
        // TODAY'S EMISSION
        // -------------------------------------------------

        if (data.length > 0) {
          setTodayEmission(Number(data[0].emission || 0));
        } else {
          setTodayEmission(0);
        }

        // =================================================
        // AI PREDICTION
        // =================================================

        const transport = data
          .filter(
            (item) =>
              item.category &&
              item.category.toLowerCase().trim() === "transport",
          )
          .reduce((sum, item) => sum + Number(item.emission || 0), 0);

        const electricity = data
          .filter(
            (item) =>
              item.category &&
              item.category.toLowerCase().trim() === "electricity",
          )
          .reduce((sum, item) => sum + Number(item.emission || 0), 0);

        const fuel = data
          .filter(
            (item) =>
              item.category && item.category.toLowerCase().trim() === "fuel",
          )
          .reduce((sum, item) => sum + Number(item.emission || 0), 0);

        try {
          const predictionResponse = await axios.post(
            `${API}/api/carbon/predict`,
            { transport, electricity, fuel },
            { timeout: 30000 },
          );

          const predicted =
            predictionResponse.data?.prediction?.predicted_emission;

          if (
            predictionResponse.data?.success === true &&
            predicted !== undefined &&
            predicted !== null &&
            Number.isFinite(Number(predicted))
          ) {
            setPrediction(Number(predicted).toFixed(2));
          } else {
            console.error(
              "Unexpected prediction response:",
              predictionResponse.data,
            );
            setPrediction("--");
          }
        } catch (error) {
          console.log("Prediction error:", error);
          setPrediction("--");
        }
      } catch (error) {
        console.log("Activity data error:", error);
      }
    };

    loadActivities();

    // =====================================================
    // LOAD ANALYTICS DATA
    // =====================================================

    const loadAnalytics = async (
      filterStartDate = "",
      filterEndDate = "",
      filterCategory = "All",
    ) => {
      try {
        setAnalyticsLoading(true);

        const params = {};

        if (filterStartDate) params.startDate = filterStartDate;
        if (filterEndDate) params.endDate = filterEndDate;
        if (filterCategory !== "All") {
          params.category = filterCategory;
        }

        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
          params,
        };

        // CATEGORY ANALYTICS

        const categoryResponse = await axios.get(
          `${API}/api/analytics/category`,
          config,
        );

        // TOP ACTIVITIES

        const topActivitiesResponse = await axios.get(
          `${API}/api/analytics/top-activities`,
          config,
        );

        // CARBON SUSTAINABILITY SCORE

        const scoreResponse = await axios.get(
          `${API}/api/analytics/score`,
          config,
        );

        setCarbonScore(scoreResponse.data);

        // DAILY, WEEKLY AND MONTHLY TRENDS

        const [dailyResponse, weeklyResponse, monthlyResponse] =
          await Promise.all([
            axios.get(`${API}/api/analytics/trends?period=daily`, config),

            axios.get(`${API}/api/analytics/trends?period=weekly`, config),

            axios.get(`${API}/api/analytics/trends?period=monthly`, config),
          ]);

        setDailyTrends({
          labels: dailyResponse.data.labels || [],
          values: dailyResponse.data.values || [],
        });

        setWeeklyTrends({
          labels: weeklyResponse.data.labels || [],
          values: weeklyResponse.data.values || [],
        });

        setMonthlyTrends({
          labels: monthlyResponse.data.labels || [],
          values: monthlyResponse.data.values || [],
        });

        // WEEKLY COMPARISON

        try {
          const weeklyComparisonResponse = await axios.get(
            `${API}/api/analytics/comparison?period=weekly`,
            config,
          );

          console.log("Weekly Comparison:", weeklyComparisonResponse.data);

          setWeeklyComparison(weeklyComparisonResponse.data);
        } catch (error) {
          console.error(
            "Weekly Comparison API Error:",
            error.response?.status,
            error.response?.data || error.message,
          );
        }

        // MONTHLY COMPARISON

        try {
          const monthlyComparisonResponse = await axios.get(
            `${API}/api/analytics/comparison?period=monthly`,
            config,
          );

          console.log("Monthly Comparison:", monthlyComparisonResponse.data);

          setMonthlyComparison(monthlyComparisonResponse.data);
        } catch (error) {
          console.error(
            "Monthly Comparison API Error:",
            error.response?.status,
            error.response?.data || error.message,
          );
        }

        setCategoryAnalytics(categoryResponse.data.categories || []);

        setTopActivities(topActivitiesResponse.data.topActivities || []);
      } catch (error) {
        console.error(
          "Analytics loading error:",
          error.response?.data || error.message,
        );
      } finally {
        setAnalyticsLoading(false);
      }
    };

    loadAnalyticsRef.current = loadAnalytics;
    loadAnalytics();

    // =====================================================
    // LOAD TRAVEL DATA
    // =====================================================

    const loadTravelData = async () => {
      try {
        const response = await axios.get(`${TRAVEL_API}/api/travel/history`, {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
          timeout: 30000,
        });

        const payload = response.data;
        const records = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.history)
            ? payload.history
            : Array.isArray(payload?.travels)
              ? payload.travels
              : Array.isArray(payload)
                ? payload
                : [];

        console.log("Travel history loaded:", records.length, records);

        const now = new Date();
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);

        const weekStart = new Date(now);
        weekStart.setDate(weekStart.getDate() - 6);
        weekStart.setHours(0, 0, 0, 0);

        let todayTotal = 0;
        let weekTotal = 0;
        const modeCount = {};
        let totalPotentialReduction = 0;

        for (const travel of records) {
          const rawEmission =
            travel.estimatedEmission ??
            travel.emission ??
            travel.totalEmission ??
            0;
          const emission = Number(rawEmission);
          const rawDate = travel.createdAt ?? travel.travelDate ?? travel.date;
          const date = rawDate ? new Date(rawDate) : null;

          if (Number.isFinite(emission) && emission >= 0) {
            if (date && !Number.isNaN(date.getTime()) && date >= today) {
              todayTotal += emission;
            }

            if (date && !Number.isNaN(date.getTime()) && date >= weekStart) {
              weekTotal += emission;
            }
          }

          const rawMode =
            travel.transportMode ?? travel.vehicleType ?? travel.mode;
          const mode = typeof rawMode === "string" ? rawMode.trim() : "";
          if (mode) {
            const normalizedMode = mode.toLowerCase();
            const existingKey = Object.keys(modeCount).find(
              (key) => key.toLowerCase() === normalizedMode,
            );
            const key = existingKey || mode;
            modeCount[key] = (modeCount[key] || 0) + 1;
          }

          const distance = Number(travel.distance || 0);
          const passengerCount = Number(travel.passengerCount || 1);
          if (
            Number.isFinite(emission) &&
            emission > 0 &&
            Number.isFinite(distance) &&
            distance > 0
          ) {
            try {
              const comparisonResponse = await axios.post(
                `${TRAVEL_API}/api/travel/compare`,
                { distance, passengerCount },
                { timeout: 30000 },
              );

              const comparisonData = comparisonResponse.data?.data;
              const comparisonItems = Array.isArray(comparisonData)
                ? comparisonData
                : comparisonData && typeof comparisonData === "object"
                  ? Object.values(comparisonData).flatMap((value) =>
                      Array.isArray(value) ? value : [value],
                    )
                  : [];

              const alternativeEmissions = comparisonItems
                .map((item) =>
                  Number(
                    item?.emission ??
                      item?.totalEmission ??
                      item?.estimatedEmission ??
                      item?.emissions,
                  ),
                )
                .filter((value) => Number.isFinite(value) && value >= 0);

              if (alternativeEmissions.length > 0) {
                const lowestEmission = Math.min(...alternativeEmissions);
                totalPotentialReduction += Math.max(
                  0,
                  emission - lowestEmission,
                );
              }
            } catch (comparisonError) {
              console.error(
                "Travel comparison error:",
                comparisonError.response?.data || comparisonError.message,
              );
            }
          }
        }

        setTodayTravelEmission(Number(todayTotal.toFixed(2)));
        setWeeklyTravelEmission(Number(weekTotal.toFixed(2)));

        const modes = Object.entries(modeCount).sort((a, b) => b[1] - a[1]);
        setMostUsedTransport(modes.length > 0 ? modes[0][0] : "--");
        setPotentialReduction(Number(totalPotentialReduction.toFixed(2)));
      } catch (error) {
        console.error(
          "Travel dashboard error:",
          error.response?.data || error.message,
        );
        setTodayTravelEmission(0);
        setWeeklyTravelEmission(0);
        setMostUsedTransport("--");
        setPotentialReduction(0);
      }
    };
    loadTravelData();

    // =====================================================
    // LOAD ENVIRONMENTAL DATA
    // =====================================================

    const loadEnvironmentalData = async (detectedCity, latitude, longitude) => {
      try {
        console.log("Loading environmental data for:", detectedCity);

        console.log("Coordinates:", latitude, longitude);

        // -------------------------------------------------
        // 1. TRY EXISTING DATA
        // -------------------------------------------------

        const latestResponse = await axios.get(
          `${API}/api/environment/latest/${encodeURIComponent(detectedCity)}`,
        );

        let latestData = latestResponse.data?.data;

        // -------------------------------------------------
        // 2. IF NO DATA, USE GPS COORDINATES
        // -------------------------------------------------

        if (!latestData) {
          console.log("No existing environmental data found.");

          console.log("Requesting fresh data using GPS coordinates...");

          const updateResponse = await axios.post(
            `${API}/api/environment/update-by-location`,
            {
              city: detectedCity,
              latitude: Number(latitude),
              longitude: Number(longitude),
            },
          );

          latestData = updateResponse.data?.data;
        }

        // -------------------------------------------------
        // 3. CHECK DATA
        // -------------------------------------------------

        if (!latestData) {
          throw new Error("Environmental data was not returned by the server.");
        }

        // -------------------------------------------------
        // 4. SAVE DATA TO STATE
        // -------------------------------------------------

        setEnvironment(latestData);

        setLocationError("");

        // -------------------------------------------------
        // 5. LOAD WEEKLY HISTORY
        // -------------------------------------------------

        try {
          const weeklyResponse = await axios.get(
            `${API}/api/environment/weekly/${encodeURIComponent(detectedCity)}`,
          );

          setEnvironmentHistory(weeklyResponse.data?.data || []);
        } catch (weeklyError) {
          console.log("Weekly environmental data error:", weeklyError);

          setEnvironmentHistory([]);
        }
      } catch (error) {
        console.log("Environmental data error:", error);

        console.log("Environmental error response:", error.response?.data);

        // -------------------------------------------------
        // DELHI FALLBACK
        // -------------------------------------------------

        try {
          const fallbackLatest = await axios.get(
            `${API}/api/environment/latest/Delhi`,
          );

          const fallbackWeekly = await axios.get(
            `${API}/api/environment/weekly/Delhi`,
          );

          setEnvironment(fallbackLatest.data?.data || null);

          setEnvironmentHistory(fallbackWeekly.data?.data || []);

          setCity("Delhi");

          setLocationError(
            `Environmental data could not be loaded for ${detectedCity}. Showing Delhi data.`,
          );
        } catch (fallbackError) {
          console.log("Delhi fallback error:", fallbackError);

          setEnvironment(null);
          setEnvironmentHistory([]);

          setLocationError("Environmental data could not be loaded.");
        }
      }
    };

    // =====================================================
    // AUTOMATIC LOCATION DETECTION
    // =====================================================

    const detectCity = async (latitude, longitude) => {
      try {
        console.log("GPS coordinates:", latitude, longitude);

        // -------------------------------------------------
        // REVERSE GEOCODING
        // -------------------------------------------------

        const response = await axios.get(
          "https://api.bigdatacloud.net/data/reverse-geocode-client",
          {
            params: {
              latitude,
              longitude,
              localityLanguage: "en",
            },
          },
        );

        const location = response.data;

        console.log("Detected location:", location);

        // -------------------------------------------------
        // GET CITY NAME
        // -------------------------------------------------

        const detectedCity =
          location.city ||
          location.locality ||
          location.principalSubdivision ||
          "Delhi";

        console.log("Detected city:", detectedCity);

        setCity(detectedCity);

        // -------------------------------------------------
        // LOAD ENVIRONMENTAL DATA
        // -------------------------------------------------

        await loadEnvironmentalData(detectedCity, latitude, longitude);
      } catch (error) {
        console.log("City detection error:", error);

        setCity("Delhi");

        setLocationError("Unable to detect your location. Showing Delhi data.");

        // -------------------------------------------------
        // DELHI FALLBACK
        // -------------------------------------------------

        try {
          const fallbackLatest = await axios.get(
            `${API}/api/environment/latest/Delhi`,
          );

          const fallbackWeekly = await axios.get(
            `${API}/api/environment/weekly/Delhi`,
          );

          setEnvironment(fallbackLatest.data?.data || null);

          setEnvironmentHistory(fallbackWeekly.data?.data || []);
        } catch (fallbackError) {
          console.log("Fallback environmental error:", fallbackError);
        }
      }
    };

    // =====================================================
    // REQUEST USER LOCATION
    // =====================================================

    if (!navigator.geolocation) {
      console.log("Geolocation is not supported.");

      setLocationError(
        "Geolocation is not supported by your browser. Showing Delhi data.",
      );

      detectCity(28.6139, 77.209);
    } else {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;

          const longitude = position.coords.longitude;

          console.log("Browser GPS location:", latitude, longitude);

          detectCity(latitude, longitude);
        },
        (error) => {
          console.log("Location permission error:", error);

          setLocationError("Location permission denied. Showing Delhi data.");

          detectCity(28.6139, 77.209);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000,
        },
      );
    }

    // =====================================================
    // AQI CITY COMPARISON
    // =====================================================

    const loadAQIComparison = async () => {
      try {
        setComparisonLoading(true);

        const response = await axios.get(
          `${API}/api/environment/compare-aqi?cities=Delhi,Lucknow,Mumbai`,
        );

        setAqiComparison(response.data?.cities || []);
      } catch (error) {
        console.log("AQI comparison error:", error);

        setAqiComparison([]);
      } finally {
        setComparisonLoading(false);
      }
    };

    loadAQIComparison();
  }, []);

  // =====================================================
  // AQI STATUS
  // =====================================================

  const getAQIStatus = (aqi) => {
    if (aqi === null || aqi === undefined) {
      return "Unknown";
    }

    if (aqi <= 50) {
      return "Good";
    }

    if (aqi <= 100) {
      return "Moderate";
    }

    if (aqi <= 150) {
      return "Unhealthy for Sensitive Groups";
    }

    if (aqi <= 200) {
      return "Poor";
    }

    if (aqi <= 300) {
      return "Very Poor";
    }

    return "Hazardous";
  };

  // =====================================================
  // SUSTAINABILITY SCORE
  // =====================================================

  const calculateSustainabilityScore = () => {
    if (!environment) {
      return null;
    }

    const aqi = Number(environment.AQI);
    const temperature = Number(environment.temperature);
    const humidity = Number(environment.humidity);

    // -------------------------------------------------
    // AQI SCORE
    // -------------------------------------------------

    let aqiScore;

    if (aqi <= 50) {
      aqiScore = 100;
    } else if (aqi <= 100) {
      aqiScore = 80;
    } else if (aqi <= 150) {
      aqiScore = 60;
    } else if (aqi <= 200) {
      aqiScore = 40;
    } else if (aqi <= 300) {
      aqiScore = 20;
    } else {
      aqiScore = 5;
    }

    // -------------------------------------------------
    // WEATHER SCORE
    // -------------------------------------------------

    let weatherScore;

    if (temperature >= 18 && temperature <= 30) {
      weatherScore = 100;
    } else if (temperature >= 15 && temperature <= 34) {
      weatherScore = 75;
    } else if (temperature >= 10 && temperature <= 38) {
      weatherScore = 50;
    } else {
      weatherScore = 25;
    }

    // -------------------------------------------------
    // HUMIDITY SCORE
    // -------------------------------------------------

    let humidityScore;

    if (humidity >= 40 && humidity <= 70) {
      humidityScore = 100;
    } else if (humidity >= 30 && humidity <= 80) {
      humidityScore = 70;
    } else {
      humidityScore = 40;
    }

    // -------------------------------------------------
    // FINAL SCORE
    // -------------------------------------------------

    const score = Math.round(
      aqiScore * 0.5 + weatherScore * 0.3 + humidityScore * 0.2,
    );

    return Math.max(0, Math.min(100, score));
  };

  const sustainabilityScore = calculateSustainabilityScore();
  const applyFilters = () => {
    let result = [...activities];

    if (startDate) {
      result = result.filter((item) => {
        const date = new Date(item.date || item.createdAt);
        return date >= new Date(`${startDate}T00:00:00`);
      });
    }

    if (endDate) {
      result = result.filter((item) => {
        const date = new Date(item.date || item.createdAt);
        return date <= new Date(`${endDate}T23:59:59`);
      });
    }

    if (selectedCategory !== "All") {
      result = result.filter((item) => item.category === selectedCategory);
    }

    setFilteredActivities(result);
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  const handleDownloadReport = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      const response = await axios.get(`${API}/api/analytics/report`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: "text/csv" }),
      );

      const link = document.createElement("a");
      link.href = url;
      link.download = "Smart_Carbon_Analytics_Report.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Report download error:", error);
      alert("Unable to download the report. Please try again.");
    }
  };
  // =====================================================
  // ENVIRONMENTAL RECOMMENDATIONS
  // =====================================================

  const getEnvironmentalRecommendation = () => {
    if (!environment) {
      return [
        "Environmental recommendations will appear when environmental data is available.",
      ];
    }

    const aqi = Number(environment.AQI);
    const temperature = Number(environment.temperature);

    const recommendations = [];

    // -------------------------------------------------
    // AQI RECOMMENDATION
    // -------------------------------------------------

    if (aqi > 150) {
      recommendations.push(
        "⚠️ Today's AQI is poor. Consider using public transport instead of private vehicles.",
      );
    } else if (aqi > 100) {
      recommendations.push(
        "😷 Air quality is unhealthy for sensitive groups. Consider reducing prolonged outdoor activity.",
      );
    } else if (aqi <= 50) {
      recommendations.push(
        "🌿 Air quality is good. Outdoor activities and walking are recommended.",
      );
    } else {
      recommendations.push(
        "🌱 Air quality is moderate. Consider sustainable transportation where possible.",
      );
    }

    // -------------------------------------------------
    // WEATHER RECOMMENDATION
    // -------------------------------------------------

    if (temperature >= 18 && temperature <= 30 && aqi <= 100) {
      recommendations.push(
        "🚶 The weather is pleasant. Walking or cycling is recommended.",
      );
    } else if (temperature > 35) {
      recommendations.push(
        "☀️ Temperature is high. Stay hydrated and avoid strenuous outdoor activity.",
      );
    } else if (temperature < 15) {
      recommendations.push(
        "🧥 Temperature is relatively low. Plan outdoor activities accordingly.",
      );
    }

    // -------------------------------------------------
    // GENERAL SUSTAINABILITY TIP
    // -------------------------------------------------

    recommendations.push(
      "♻️ Continue reducing unnecessary energy use and choosing low-carbon transportation.",
    );

    return recommendations;
  };

  // =====================================================
  // CHART LABELS
  // =====================================================

  const chartLabels = environmentHistory.map((item) =>
    new Date(item.timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  );

  // =====================================================
  // TEMPERATURE CHART
  // =====================================================

  const temperatureData = {
    labels: chartLabels,

    datasets: [
      {
        label: "Temperature (°C)",

        data: environmentHistory.map((item) => Number(item.temperature)),

        tension: 0.3,

        borderWidth: 3,

        pointRadius: 5,

        pointHoverRadius: 7,
      },
    ],
  };

  // =====================================================
  // HUMIDITY CHART
  // =====================================================

  const humidityData = {
    labels: chartLabels,

    datasets: [
      {
        label: "Humidity (%)",

        data: environmentHistory.map((item) => Number(item.humidity)),

        tension: 0.3,

        borderWidth: 3,

        pointRadius: 5,

        pointHoverRadius: 7,
      },
    ],
  };

  // =====================================================
  // AQI CHART
  // =====================================================

  const aqiData = {
    labels: chartLabels,

    datasets: [
      {
        label: "AQI",

        data: environmentHistory.map((item) => Number(item.AQI)),

        tension: 0.3,

        borderWidth: 3,

        pointRadius: 5,

        pointHoverRadius: 7,
      },
    ],
  };

  // =====================================================
  // CHART OPTIONS
  // =====================================================
  const dailyEmissionData = {
    labels: dailyTrends.labels,
    datasets: [
      {
        label: "Daily Emissions (kg CO₂e)",
        data: dailyTrends.values,
        tension: 0.3,
        borderWidth: 3,
        pointRadius: 4,
      },
    ],
  };

  const weeklyEmissionData = {
    labels: weeklyTrends.labels,
    datasets: [
      {
        label: "Weekly Emissions (kg CO₂e)",
        data: weeklyTrends.values,
        tension: 0.3,
        borderWidth: 3,
        pointRadius: 4,
      },
    ],
  };

  const monthlyEmissionData = {
    labels: monthlyTrends.labels,
    datasets: [
      {
        label: "Monthly Emissions (kg CO₂e)",
        data: monthlyTrends.values,
        tension: 0.3,
        borderWidth: 3,
        pointRadius: 4,
      },
    ],
  };
  const chartOptions = {
    responsive: true,

    maintainAspectRatio: false,

    interaction: {
      mode: "index",
      intersect: false,
    },

    plugins: {
      legend: {
        display: true,

        position: "top",

        labels: {
          font: {
            size: 14,
          },
        },
      },

      tooltip: {
        enabled: true,
      },
    },

    scales: {
      x: {
        ticks: {
          autoSkip: false,

          maxRotation: 0,

          font: {
            size: 12,
          },
        },

        grid: {
          display: true,
        },
      },

      y: {
        beginAtZero: false,

        ticks: {
          font: {
            size: 12,
          },
        },

        grid: {
          display: true,
        },
      },
    },
  };

  // =====================================================
  // PERSONALIZED WEEKLY AI FORECAST
  // =====================================================

  useEffect(() => {
    const loadPersonalizedForecast = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        if (!user.token) {
          setForecastError(
            "Please log in again to view your personalized forecast.",
          );
          setForecastLoading(false);
          return;
        }

        const response = await axios.get(
          `${API}/api/predictions/personalized`,
          {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
            timeout: 30000,
          },
        );

        if (
          response.data?.success &&
          Array.isArray(response.data.daily_forecast)
        ) {
          setWeeklyForecast(response.data);
          setForecastError("");
        } else {
          setForecastError(
            response.data?.message || "Forecast data is unavailable.",
          );
        }
      } catch (error) {
        console.error("Personalized forecast error:", error);
        setForecastError(
          error.response?.data?.message ||
            "Unable to load personalized forecast. Please try refreshing.",
        );
      } finally {
        setForecastLoading(false);
      }
    };

    loadPersonalizedForecast();
  }, []);

  // =====================================================
  // HISTORICAL HOUSEHOLD ELECTRICITY FORECAST
  // =====================================================

  useEffect(() => {
    const loadEnergyForecast = async () => {
      try {
        setEnergyForecastLoading(true);
        setEnergyForecastError("");

        const response = await axios.get(
          `${API}/api/predictions/energy-forecast`,
          { timeout: 60000 },
        );

        if (
          response.data?.success &&
          Array.isArray(response.data.predictions)
        ) {
          setEnergyForecast(response.data);
        } else {
          setEnergyForecastError(
            response.data?.message || "Electricity forecast is unavailable.",
          );
        }
      } catch (error) {
        console.error("Electricity forecast error:", error);
        setEnergyForecastError(
          error.response?.data?.message ||
            "Unable to load the household electricity forecast.",
        );
      } finally {
        setEnergyForecastLoading(false);
      }
    };

    loadEnergyForecast();
  }, []);

  const energyForecastChartData = {
    labels:
      energyForecast?.predictions?.map((item) =>
        new Date(`${item.date}T00:00:00`).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
      ) || [],
    datasets: [
      {
        label: "Predicted electricity (kWh)",
        data:
          energyForecast?.predictions?.map((item) =>
            Number(item.predicted_energy_kwh),
          ) || [],
        borderColor: "#7CFC8A",
        backgroundColor: "rgba(124, 252, 138, 0.2)",
        pointBackgroundColor: "#7CFC8A",
        pointBorderColor: "#ffffff",
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 3,
        tension: 0.3,
        fill: false,
      },
    ],
  };

  const energyForecastChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top",
        labels: { color: "#ffffff" },
      },
      tooltip: {
        callbacks: {
          label: (context) => `${Number(context.parsed.y).toFixed(2)} kWh`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: "#ffffff" },
        grid: { color: "rgba(255,255,255,0.1)" },
      },
      y: {
        beginAtZero: true,
        ticks: { color: "#ffffff" },
        grid: { color: "rgba(255,255,255,0.1)" },
        title: {
          display: true,
          text: "Electricity consumption (kWh)",
          color: "#ffffff",
        },
      },
    },
  };

  const forecastChartData = {
    labels:
      weeklyForecast?.daily_forecast?.map((item) =>
        new Date(`${item.date}T00:00:00`).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
      ) || [],
    datasets: [
      {
        label: "Predicted emissions (kg CO₂)",
        data:
          weeklyForecast?.daily_forecast?.map((item) =>
            Number(item.predicted_emission),
          ) || [],
        borderColor: "#7CFC8A",
        backgroundColor: "rgba(124, 252, 138, 0.2)",
        pointBackgroundColor: "#7CFC8A",
        pointBorderColor: "#ffffff",
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 3,
        tension: 0.3,
        fill: false,
      },
    ],
  };
  const forecastChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top",
        labels: {
          color: "#ffffff",
        },
      },
      tooltip: {
        callbacks: {
          label: (context) => `${Number(context.parsed.y).toFixed(2)} kg CO₂`,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: "#ffffff",
        },
        grid: {
          color: "rgba(255,255,255,0.1)",
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: "#ffffff",
        },
        grid: {
          color: "rgba(255,255,255,0.1)",
        },
        title: {
          display: true,
          text: "Predicted emissions (kg CO₂)",
          color: "#ffffff",
        },
      },
    },
  };

  const forecastValues =
    weeklyForecast?.daily_forecast
      ?.map((item) => Number(item.predicted_emission))
      .filter(Number.isFinite) || [];
  const forecastMean = forecastValues.length
    ? forecastValues.reduce((sum, value) => sum + value, 0) /
      forecastValues.length
    : 0;
  const forecastStdDev = forecastValues.length
    ? Math.sqrt(
        forecastValues.reduce(
          (sum, value) => sum + (value - forecastMean) ** 2,
          0,
        ) / forecastValues.length,
      )
    : 0;
  const forecastAlertThreshold = forecastMean + 2 * forecastStdDev;
  const forecastAlerts =
    weeklyForecast?.daily_forecast?.filter(
      (item) => Number(item.predicted_emission) > forecastAlertThreshold,
    ) || [];

  const handleFoodPrediction = async (event) => {
    event.preventDefault();
    setFoodLoading(true);
    setFoodError("");
    setFoodPrediction(null);

    const quantity = Number(foodQuantity);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setFoodError("Please enter a quantity greater than zero.");
      setFoodLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        `${API}/api/predictions/food`,
        { food_product: foodProduct, quantity },
        { headers: { "Content-Type": "application/json" }, timeout: 30000 },
      );

      if (response.data?.success) {
        setFoodPrediction(response.data);
      } else {
        setFoodError(response.data?.message || "Food footprint could not be calculated.");
      }
    } catch (error) {
      console.error("Food footprint calculation error:", error);
      setFoodError(
        error.response?.data?.message ||
          "Unable to calculate food footprint. Please check that the backend is running.",
      );
    } finally {
      setFoodLoading(false);
    }
  };

  const handleTransportInputChange = (event) => {
    const { name, value } = event.target;
    setTransportForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleTransportPrediction = async (event) => {
    event.preventDefault();
    setTransportLoading(true);
    setTransportError("");
    setTransportPrediction(null);

    const numericFields = [
      "Engine Size(L)",
      "Cylinders",
      "Fuel Consumption City (L/100 km)",
      "Fuel Consumption Hwy (L/100 km)",
      "Fuel Consumption Comb (L/100 km)",
      "Fuel Consumption Comb (mpg)",
    ];

    const payload = { ...transportForm };
    for (const field of numericFields) {
      payload[field] = Number(payload[field]);
      if (!Number.isFinite(payload[field]) || payload[field] <= 0) {
        setTransportError(`Please enter a valid positive value for ${field}.`);
        setTransportLoading(false);
        return;
      }
    }

    try {
      const response = await axios.post(
        `${API}/api/predictions/transport`,
        payload,
        { headers: { "Content-Type": "application/json" }, timeout: 30000 },
      );

      if (
        response.data?.success &&
        Number.isFinite(Number(response.data.predicted_co2_emissions))
      ) {
        setTransportPrediction(response.data);
      } else {
        setTransportError(
          response.data?.message || "The transport prediction could not be generated.",
        );
      }
    } catch (error) {
      console.error("Transport prediction error:", error);
      setTransportError(
        error.response?.data?.message ||
          "Unable to generate the transport prediction. Please check that the backend is running.",
      );
    } finally {
      setTransportLoading(false);
    }
  };

  // =====================================================
  // DASHBOARD
  // =====================================================

  return (
    <>
      <Navbar />

      <div className="dashboard">
        <div className="dashboard-container">
          {/* =================================================
              HEADER
          ================================================= */}

          <h1 className="dashboard-title">Smart Carbon Tracker</h1>

          <p className="dashboard-subtitle">
            Monitor and reduce your carbon footprint.
          </p>

          {/* =================================================
              CARBON SUMMARY
          ================================================= */}

          <div className="glass-card analytics-filter-section">
            <h2>Advanced Analytics Filters</h2>

            <div className="analytics-filter-controls">
              <div>
                <label>Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div>
                <label>End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>

              <div>
                <label>Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  <option value="Transport">Transport</option>
                  <option value="Electricity">Electricity</option>
                  <option value="Fuel">Fuel</option>
                  <option value="Food">Food</option>
                  <option value="Travel">Travel</option>
                </select>
              </div>

              <button onClick={applyFilters}>Apply Filters</button>

              <button
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                  setSelectedCategory("All");
                  setFilteredActivities(activities);
                }}
              >
                Reset
              </button>
              <button onClick={handleRefresh}>Refresh Dashboard</button>

              <button onClick={handleDownloadReport}>
                Download CSV Report
              </button>
            </div>
          </div>
          <div className="summary-section">
            <SummaryCard
              title="Today's Emission"
              value={`${todayEmission} kg CO₂`}
            />

            <SummaryCard
              title="This Week"
              value={`${weekEmission.toFixed(2)} kg CO₂`}
            />

            <SummaryCard title="Prediction" value={`${prediction} kg CO₂`} />

            <SummaryCard title="Goal" value={`${goal} kg CO₂`} />
          </div>

          {/* =================================================
              PERSONALIZED AI WEEKLY FORECAST
          ================================================= */}

          <div className="environment-section ai-forecast-section">
            <h2 className="environment-title">
              🤖 Personalized AI Emission Forecast
            </h2>
            <p className="environment-subtitle">
              A seven-day forecast generated from your recorded activity
              history.
            </p>

            {forecastLoading ? (
              <div className="glass-card ai-forecast-message">
                Loading your personalized forecast...
              </div>
            ) : forecastError ? (
              <div className="glass-card ai-forecast-message">
                {forecastError}
              </div>
            ) : weeklyForecast ? (
              <>
                <div className="summary-section ai-forecast-summary">
                  <SummaryCard
                    title="Predicted Next 7 Days"
                    value={`${Number(weeklyForecast.predicted_week_emissions).toFixed(2)} kg CO₂`}
                  />
                  <SummaryCard
                    title="Daily Predicted Average"
                    value={`${Number(weeklyForecast.average_daily_predicted_emissions).toFixed(2)} kg CO₂`}
                  />
                  <SummaryCard
                    title="Expected Change"
                    value={`${Number(weeklyForecast.expected_change_percent) > 0 ? "+" : ""}${Number(weeklyForecast.expected_change_percent).toFixed(2)}%`}
                  />
                  <SummaryCard
                    title="Emission Trend"
                    value={weeklyForecast.trend || "Not available"}
                  />
                </div>

                <div className="glass-card ai-forecast-chart-card">
                  <h3>Next 7 Days – Predicted Emissions</h3>
                  <div className="ai-forecast-chart">
                    <Line
                      data={forecastChartData}
                      options={forecastChartOptions}
                    />
                  </div>
                </div>

                <div className="glass-card ai-forecast-details">
                  <h3>Forecast Details</h3>
                  <p>
                    <strong>Model:</strong> {weeklyForecast.model}
                  </p>
                  <p>
                    <strong>Data source:</strong> Personal activity records from
                    MongoDB
                  </p>
                  <p>
                    <strong>Previous 7 recorded days:</strong>{" "}
                    {Number(
                      weeklyForecast.previous_7_recorded_days_emissions,
                    ).toFixed(2)}{" "}
                    kg CO₂
                  </p>
                  <p>
                    <strong>Forecast period:</strong>{" "}
                    {weeklyForecast.daily_forecast[0]?.date} to{" "}
                    {
                      weeklyForecast.daily_forecast[
                        weeklyForecast.daily_forecast.length - 1
                      ]?.date
                    }
                  </p>
                  <p className="ai-forecast-note">
                    These values are estimates, not measured emissions. The
                    current model uses a 7-day moving average.
                  </p>
                </div>

                <div className="glass-card ai-forecast-details">
                  <h3>🚨 High-Emission Forecast Alerts</h3>
                  {forecastAlerts.length > 0 ? (
                    forecastAlerts.map((item) => (
                      <p key={item.date}>
                        <strong>{item.date}:</strong>{" "}
                        {Number(item.predicted_emission).toFixed(2)} kg CO₂ –
                        above the forecast screening threshold of{" "}
                        {forecastAlertThreshold.toFixed(2)} kg CO₂.
                      </p>
                    ))
                  ) : (
                    <p>
                      No unusually high forecast days were detected by the
                      current screening threshold.
                    </p>
                  )}
                  <p className="ai-forecast-note">
                    Alert screening uses the forecast values (mean + 2 standard
                    deviations); it is a preliminary indicator, not a validated
                    risk threshold.
                  </p>
                </div>
              </>
            ) : null}
          </div>

          {/* =================================================
              HISTORICAL HOUSEHOLD ELECTRICITY FORECAST
          ================================================= */}

          <div className="environment-section ai-forecast-section">
            <h2 className="environment-title">
              ⚡ AI Household Electricity Forecast
            </h2>
            <p className="environment-subtitle">
              A seven-day electricity-consumption forecast from a historical
              household dataset. This is a separate research demonstration and
              is not calculated from your personal activity records.
            </p>

            {energyForecastLoading ? (
              <div className="glass-card ai-forecast-message">
                Loading household electricity forecast...
              </div>
            ) : energyForecastError ? (
              <div className="glass-card ai-forecast-message">
                {energyForecastError}
              </div>
            ) : energyForecast ? (
              <>
                <div className="summary-section ai-forecast-summary">
                  <SummaryCard
                    title="Predicted 7-Day Electricity"
                    value={`${(energyForecast.predictions || [])
                      .reduce(
                        (total, item) =>
                          total + Number(item.predicted_energy_kwh || 0),
                        0,
                      )
                      .toFixed(2)} kWh`}
                  />
                  <SummaryCard
                    title="Average Daily Electricity"
                    value={`${(energyForecast.predictions?.length
                      ? (energyForecast.predictions || []).reduce(
                          (total, item) =>
                            total + Number(item.predicted_energy_kwh || 0),
                          0,
                        ) / energyForecast.predictions.length
                      : 0
                    ).toFixed(2)} kWh`}
                  />
                  <SummaryCard
                    title="Forecast Days"
                    value={`${energyForecast.predictions?.length || 0} days`}
                  />
                </div>

                <div className="glass-card ai-forecast-chart-card">
                  <h3>Next 7 Days – Predicted Electricity Consumption</h3>
                  <div className="ai-forecast-chart">
                    <Line
                      data={energyForecastChartData}
                      options={energyForecastChartOptions}
                    />
                  </div>
                </div>

                <div className="glass-card ai-forecast-details">
                  <h3>Electricity Forecast Details</h3>
                  <p>
                    <strong>Model:</strong>{" "}
                    {energyForecast.model || "Random Forest"}
                  </p>
                  <p>
                    <strong>Dataset:</strong>{" "}
                    {energyForecast.dataset ||
                      "Household Electric Power Consumption"}
                  </p>
                  <p>
                    <strong>Dataset location:</strong>{" "}
                    {energyForecast.location || "France"}
                  </p>
                  <p>
                    <strong>Last historical date:</strong>{" "}
                    {energyForecast.last_historical_date || "2010-11-25"}
                  </p>
                  {energyForecast.predictions?.length > 0 && (
                    <p>
                      <strong>Forecast period:</strong>{" "}
                      {energyForecast.predictions[0].date} to{" "}
                      {energyForecast.predictions[
                        energyForecast.predictions.length - 1
                      ].date}
                    </p>
                  )}
                  <p>
                    <strong>Carbon conversion:</strong>{" "}
                    {energyForecast.carbon_conversion_status || "Pending"}
                  </p>
                  <p className="ai-forecast-note">
                    This dataset contains historical electricity measurements
                    from one household in France (2006–2010). The displayed
                    forecast dates are historical continuation dates, not a
                    forecast for the current date. Electricity consumption in
                    kWh is not the same as carbon emissions. No CO₂ value is
                    calculated here while the appropriate emission factor is
                    unverified.
                  </p>
                </div>
              </>
            ) : (
              <div className="glass-card ai-forecast-message">
                No electricity forecast data is available.
              </div>
            )}
          </div>

          <div className="environment-section ai-forecast-section">
            <h2 className="environment-title">🚗 AI Vehicle CO₂ Emission Estimator</h2>
            <p className="environment-subtitle">
              Enter vehicle specifications and fuel-consumption details to estimate
              the vehicle's CO₂ emissions per kilometre using the trained Random
              Forest model.
            </p>

            <form className="glass-card" onSubmit={handleTransportPrediction}>
              <div className="analytics-filter-controls">
                <div>
                  <label htmlFor="transport-make">Vehicle Make</label>
                  <input id="transport-make" name="Make" value={transportForm.Make} onChange={handleTransportInputChange} required />
                </div>
                <div>
                  <label htmlFor="transport-model">Vehicle Model</label>
                  <input id="transport-model" name="Model" value={transportForm.Model} onChange={handleTransportInputChange} required />
                </div>
                <div>
                  <label htmlFor="transport-class">Vehicle Class</label>
                  <select id="transport-class" name="Vehicle Class" value={transportForm["Vehicle Class"]} onChange={handleTransportInputChange}>
                    {["COMPACT", "SUV - SMALL", "SUV - STANDARD", "MID-SIZE", "FULL-SIZE", "SUBCOMPACT", "TWO-SEATER", "MINICOMPACT", "MINIVAN", "STATION WAGON - SMALL", "STATION WAGON - MID-SIZE", "PICKUP TRUCK - SMALL", "PICKUP TRUCK - STANDARD", "VAN - CARGO", "VAN - PASSENGER", "SPECIAL PURPOSE VEHICLE"].map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="transport-engine">Engine Size (L)</label>
                  <input id="transport-engine" type="number" min="0.1" step="0.1" name="Engine Size(L)" value={transportForm["Engine Size(L)"]} onChange={handleTransportInputChange} required />
                </div>
                <div>
                  <label htmlFor="transport-cylinders">Cylinders</label>
                  <input id="transport-cylinders" type="number" min="1" step="1" name="Cylinders" value={transportForm.Cylinders} onChange={handleTransportInputChange} required />
                </div>
                <div>
                  <label htmlFor="transport-transmission">Transmission</label>
                  <select id="transport-transmission" name="Transmission" value={transportForm.Transmission} onChange={handleTransportInputChange}>
                    {["A", "AM", "AS", "AV", "M"].map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="transport-fuel">Fuel Type</label>
                  <select id="transport-fuel" name="Fuel Type" value={transportForm["Fuel Type"]} onChange={handleTransportInputChange}>
                    {["X", "Z", "D", "E", "N"].map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="transport-city">City Consumption (L/100 km)</label>
                  <input id="transport-city" type="number" min="0.1" step="0.1" name="Fuel Consumption City (L/100 km)" value={transportForm["Fuel Consumption City (L/100 km)"]} onChange={handleTransportInputChange} required />
                </div>
                <div>
                  <label htmlFor="transport-highway">Highway Consumption (L/100 km)</label>
                  <input id="transport-highway" type="number" min="0.1" step="0.1" name="Fuel Consumption Hwy (L/100 km)" value={transportForm["Fuel Consumption Hwy (L/100 km)"]} onChange={handleTransportInputChange} required />
                </div>
                <div>
                  <label htmlFor="transport-combined">Combined Consumption (L/100 km)</label>
                  <input id="transport-combined" type="number" min="0.1" step="0.1" name="Fuel Consumption Comb (L/100 km)" value={transportForm["Fuel Consumption Comb (L/100 km)"]} onChange={handleTransportInputChange} required />
                </div>
                <div>
                  <label htmlFor="transport-mpg">Combined Consumption (mpg)</label>
                  <input id="transport-mpg" type="number" min="1" step="1" name="Fuel Consumption Comb (mpg)" value={transportForm["Fuel Consumption Comb (mpg)"]} onChange={handleTransportInputChange} required />
                </div>
              </div>

              <button type="submit" disabled={transportLoading}>
                {transportLoading ? "Predicting..." : "Predict Vehicle CO₂ Emissions"}
              </button>

              {transportError && <p role="alert" className="environment-error">{transportError}</p>}

              {transportPrediction && (
                <div className="environment-cards" style={{ marginTop: "20px" }}>
                  <div className="glass-card environment-card">
                    <h3>Predicted Vehicle Emissions</h3>
                    <div className="environment-main-value">
                      {Number(transportPrediction.predicted_co2_emissions).toFixed(2)} g/km
                    </div>
                    <p><strong>Model:</strong> {transportPrediction.model || "Random Forest Regressor"}</p>
                    <p className="ai-forecast-note">
                      This is an estimate based on vehicle specifications and the
                      Canadian vehicle dataset. It is not a measurement of your
                      actual journey emissions.
                    </p>
                  </div>
                </div>
              )}
            </form>
          </div>

          <div className="environment-section ai-forecast-section">
            <h2 className="environment-title">🥗 Food Carbon Footprint Estimator</h2>
            <p className="environment-subtitle">
              Select a food product and enter the quantity consumed to estimate its
              production-related carbon footprint using the food production dataset.
            </p>

            <form className="glass-card" onSubmit={handleFoodPrediction}>
              <div className="analytics-filter-controls">
                <div>
                  <label htmlFor="food-product">Food Product</label>
                  <select
                    id="food-product"
                    value={foodProduct}
                    onChange={(event) => setFoodProduct(event.target.value)}
                  >
                    {foodProducts.map((product) => (
                      <option key={product} value={product}>{product}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="food-quantity">Quantity (kg)</label>
                  <input
                    id="food-quantity"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={foodQuantity}
                    onChange={(event) => setFoodQuantity(event.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" disabled={foodLoading}>
                {foodLoading ? "Calculating..." : "Calculate Food CO₂ Footprint"}
              </button>

              {foodError && <p role="alert" className="environment-error">{foodError}</p>}

              {foodPrediction && (
                <div className="environment-cards" style={{ marginTop: "20px" }}>
                  <div className="glass-card environment-card">
                    <h3>Estimated Food Carbon Footprint</h3>
                    <div className="environment-main-value">
                      {Number(foodPrediction.predicted_emissions).toFixed(2)} kg CO₂e
                    </div>
                    <p><strong>Food:</strong> {foodPrediction.food_product}</p>
                    <p><strong>Quantity:</strong> {foodPrediction.quantity_kg} kg</p>
                    <p><strong>Emission factor:</strong> {Number(foodPrediction.emission_factor).toFixed(2)} kg CO₂e/kg</p>
                    <p className="ai-forecast-note">
                      This estimate uses the dataset's production-related emission factor.
                      It represents the selected food quantity, not a measurement of an
                      individual product or meal.
                    </p>
                  </div>
                </div>
              )}
            </form>
          </div>

          <div className="summary-section travel-dashboard-section">
            <SummaryCard
              title="Today's Travel Emissions"
              value={`${todayTravelEmission.toFixed(2)} kg CO₂e`}
            />

            <SummaryCard
              title="Weekly Travel Emissions"
              value={`${weeklyTravelEmission.toFixed(2)} kg CO₂e`}
            />

            <SummaryCard
              title="Most Used Transport"
              value={mostUsedTransport}
            />

            <SummaryCard
              title="Potential Reduction"
              value={`${potentialReduction.toFixed(2)} kg CO₂e`}
            />
          </div>

          {/* =================================================
              ACTIVITIES + WEEKLY EMISSION
          ================================================= */}

          <div className="dashboard-middle">
            <div className="glass-card activity-section">
              <ActivityTable activities={filteredActivities} />
            </div>

            <div className="glass-card chart-section">
              <h3>Emission Analysis</h3>
              <BarChart activities={filteredActivities} />
            </div>
          </div>
          <div className="environment-section">
            <h2 className="environment-title">📊 Historical Emission Trends</h2>

            <p className="environment-subtitle">
              Analyze your carbon emissions over different time periods.
            </p>

            <div className="environment-charts">
              <div className="glass-card environment-chart-card">
                <h3>Daily Emission Trends</h3>
                <div className="environment-chart">
                  {dailyTrends.labels.length > 0 ? (
                    <Line data={dailyEmissionData} options={chartOptions} />
                  ) : (
                    <p>No daily emission data available.</p>
                  )}
                </div>
              </div>
              <div className="environment-section">
                <h2 className="environment-title">
                  📈 Emission Period Comparison
                </h2>

                <div className="environment-cards">
                  {[
                    { title: "Weekly Comparison", data: weeklyComparison },
                    { title: "Monthly Comparison", data: monthlyComparison },
                  ].map((item) => (
                    <div
                      className="glass-card environment-card"
                      key={item.title}
                    >
                      <h3>{item.title}</h3>

                      {item.data ? (
                        <>
                          <p>Current: {item.data.currentTotal} kg CO₂e</p>

                          <p>Previous: {item.data.previousTotal} kg CO₂e</p>

                          <h3>
                            {item.data.percentageChange === null
                              ? "No previous data"
                              : `${Math.abs(item.data.percentageChange)}% ${
                                  item.data.percentageChange > 0
                                    ? "Increase"
                                    : item.data.percentageChange < 0
                                      ? "Decrease"
                                      : "No Change"
                                }`}
                          </h3>

                          <p>{item.data.message}</p>
                        </>
                      ) : (
                        <p>Loading comparison data...</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card environment-chart-card">
                <h3>Weekly Emission Trends</h3>
                <div className="environment-chart">
                  {weeklyTrends.labels.length > 0 ? (
                    <Line data={weeklyEmissionData} options={chartOptions} />
                  ) : (
                    <p>No weekly emission data available.</p>
                  )}
                </div>
              </div>

              <div className="glass-card environment-chart-card">
                <h3>Monthly Emission Trends</h3>
                <div className="environment-chart">
                  {monthlyTrends.labels.length > 0 ? (
                    <Line data={monthlyEmissionData} options={chartOptions} />
                  ) : (
                    <p>No monthly emission data available.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* =================================================
              ENVIRONMENTAL MONITORING
          ================================================= */}
          {/* ADVANCED ANALYTICS */}

          <div className="environment-section">
            <h2 className="environment-title">Advanced Emission Analytics</h2>

            <p className="environment-subtitle">
              Understand your emission patterns and highest-emission activities.
            </p>

            <div className="environment-cards">
              {/* CATEGORY BREAKDOWN */}

              <div className="glass-card environment-card">
                <h3>Category Emission Breakdown</h3>

                {analyticsLoading ? (
                  <p>Loading category analytics...</p>
                ) : categoryAnalytics.length > 0 ? (
                  categoryAnalytics.map((item) => (
                    <div key={item.category} style={{ marginBottom: "18px" }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: "6px",
                        }}
                      >
                        <strong>{item.category}</strong>
                        <span>{item.emission} kg CO₂e</span>
                      </div>

                      <div
                        style={{
                          width: "100%",
                          height: "12px",
                          background: "rgba(255,255,255,0.15)",
                          borderRadius: "10px",
                        }}
                      >
                        <div
                          style={{
                            width: `${Math.min(item.percentage, 100)}%`,
                            height: "100%",
                            background: "#a8e66c",
                            borderRadius: "10px",
                          }}
                        />
                      </div>

                      <small>{item.percentage}%</small>
                    </div>
                  ))
                ) : (
                  <p>No category data available.</p>
                )}
              </div>

              {/* TOP 5 ACTIVITIES */}

              <div className="glass-card environment-card">
                <h3>Top 5 Highest-Emission Activities</h3>

                {analyticsLoading ? (
                  <p>Loading top activities...</p>
                ) : topActivities.length > 0 ? (
                  topActivities.map((item, index) => (
                    <div key={item.activity} style={{ marginBottom: "18px" }}>
                      <p>
                        <strong>
                          {index + 1}. {item.activity}
                        </strong>
                      </p>

                      <h3>{item.emission} kg CO₂e</h3>
                    </div>
                  ))
                ) : (
                  <p>No activity data available.</p>
                )}
              </div>
            </div>
          </div>
          <div className="environment-section">
            <h2 className="environment-title">Environmental Monitoring</h2>

            <p className="environment-subtitle">
              📍 Real-time weather and air quality conditions for{" "}
              <strong>{city}</strong>.
            </p>

            {locationError && (
              <p className="environment-error">{locationError}</p>
            )}

            {/* =================================================
                WEATHER + AIR QUALITY
            ================================================= */}

            <div className="environment-cards">
              {/* WEATHER */}

              <div className="glass-card environment-card">
                <h3>🌤️ Weather</h3>

                {environment ? (
                  <>
                    <div className="environment-main-value">
                      {environment.temperature}°C
                    </div>

                    <p>
                      <strong>Condition:</strong> {environment.weather}
                    </p>

                    <p>
                      <strong>Humidity:</strong> {environment.humidity}%
                    </p>

                    <p>
                      <strong>City:</strong> {environment.city}
                    </p>
                  </>
                ) : (
                  <p>Loading weather data...</p>
                )}
              </div>

              {/* AIR QUALITY */}

              <div className="glass-card environment-card">
                <h3>🌫️ Air Quality</h3>

                {environment ? (
                  <>
                    <div className="environment-main-value">
                      AQI {environment.AQI}
                    </div>

                    <p>
                      <strong>Status:</strong> {getAQIStatus(environment.AQI)}
                    </p>

                    <p>
                      <strong>PM2.5:</strong> {environment.PM25}
                    </p>

                    <p>
                      <strong>PM10:</strong> {environment.PM10}
                    </p>
                  </>
                ) : (
                  <p>Loading air quality data...</p>
                )}
              </div>
            </div>
            <div className="environment-section">
              <h2 className="environment-title">
                🌱 Carbon Sustainability Score
              </h2>

              <div className="environment-cards">
                <div className="glass-card environment-card">
                  {carbonScore?.score !== null &&
                  carbonScore?.score !== undefined ? (
                    <>
                      <div className="environment-main-value">
                        {carbonScore.score}/100
                      </div>

                      <p>
                        <strong>Average Daily Emission:</strong>{" "}
                        {carbonScore.averageDailyEmission} kg CO₂e/day
                      </p>

                      <p>
                        <strong>Total Emission:</strong>{" "}
                        {carbonScore.totalEmission} kg CO₂e
                      </p>

                      <p>
                        <strong>Analysis Period:</strong>{" "}
                        {carbonScore.periodDays} days
                      </p>

                      <p>
                        <strong>Rating:</strong>{" "}
                        {carbonScore.score >= 80
                          ? "Excellent"
                          : carbonScore.score >= 60
                            ? "Good"
                            : carbonScore.score >= 40
                              ? "Moderate"
                              : "Needs Improvement"}
                      </p>

                      <small>{carbonScore.message}</small>
                    </>
                  ) : (
                    <p>
                      {carbonScore?.message ||
                        "Loading carbon sustainability score..."}
                    </p>
                  )}
                </div>
              </div>
            </div>
            {/* =================================================
                ENVIRONMENTAL CHARTS
            ================================================= */}

            <div className="environment-charts">
              {/* TEMPERATURE */}

              <div className="glass-card environment-chart-card">
                <h3>🌡️ Temperature Trend</h3>

                <div className="environment-chart">
                  {environmentHistory.length > 0 ? (
                    <Line data={temperatureData} options={chartOptions} />
                  ) : (
                    <p>Loading temperature data...</p>
                  )}
                </div>
              </div>

              {/* HUMIDITY */}

              <div className="glass-card environment-chart-card">
                <h3>💧 Humidity Trend</h3>

                <div className="environment-chart">
                  {environmentHistory.length > 0 ? (
                    <Line data={humidityData} options={chartOptions} />
                  ) : (
                    <p>Loading humidity data...</p>
                  )}
                </div>
              </div>

              {/* AQI */}

              <div className="glass-card environment-chart-card">
                <h3>🏭 Air Quality Trend</h3>

                <div className="environment-chart">
                  {environmentHistory.length > 0 ? (
                    <Line data={aqiData} options={chartOptions} />
                  ) : (
                    <p>Loading AQI data...</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* =================================================
              SUSTAINABILITY SCORE
          ================================================= */}

          <div className="environment-section">
            <h2 className="environment-title">🌱 Sustainability Score</h2>

            <p className="environment-subtitle">
              A combined score based on AQI and local weather conditions.
            </p>

            <div className="environment-cards">
              <div className="glass-card environment-card">
                <h3>🌍 Environmental Sustainability</h3>

                {sustainabilityScore !== null ? (
                  <>
                    <div className="environment-main-value">
                      {sustainabilityScore}
                      /100
                    </div>

                    <p>
                      <strong>Rating:</strong>{" "}
                      {sustainabilityScore >= 80
                        ? "Excellent"
                        : sustainabilityScore >= 60
                          ? "Good"
                          : sustainabilityScore >= 40
                            ? "Moderate"
                            : "Needs Improvement"}
                    </p>

                    <p>
                      📍 Location: <strong>{city}</strong>
                    </p>
                  </>
                ) : (
                  <p>Loading sustainability score...</p>
                )}
              </div>
            </div>
          </div>

          {/* =================================================
              ENVIRONMENTAL ALERTS
          ================================================= */}

          <div className="environment-section">
            <h2 className="environment-title">
              🚨 Environmental Alerts & Recommendations
            </h2>

            <p className="environment-subtitle">
              Personalized suggestions based on current environmental
              conditions.
            </p>

            <div className="glass-card recommend-section">
              {getEnvironmentalRecommendation().map((recommendation, index) => (
                <p key={index}>{recommendation}</p>
              ))}
            </div>
          </div>

          {/* =================================================
              AQI CITY COMPARISON
          ================================================= */}

          <div className="environment-section">
            <h2 className="environment-title">🌍 Compare City AQI</h2>

            <p className="environment-subtitle">
              Compare air quality across different cities.
            </p>

            <div className="environment-cards">
              {comparisonLoading ? (
                <div className="glass-card environment-card">
                  <h3>🌫️ AQI Comparison</h3>

                  <p>Loading city AQI data...</p>
                </div>
              ) : aqiComparison.length > 0 ? (
                aqiComparison.map((item) => (
                  <div className="glass-card environment-card" key={item.city}>
                    <h3>📍 {item.city}</h3>

                    {item.available ? (
                      <>
                        <div className="environment-main-value">
                          AQI {item.AQI}
                        </div>

                        <p>
                          <strong>Status:</strong> {getAQIStatus(item.AQI)}
                        </p>

                        <p>
                          <strong>PM2.5:</strong> {item.PM25}
                        </p>

                        <p>
                          <strong>PM10:</strong> {item.PM10}
                        </p>
                      </>
                    ) : (
                      <p>Environmental data not available yet.</p>
                    )}
                  </div>
                ))
              ) : (
                <div className="glass-card environment-card">
                  <h3>🌫️ AQI Comparison</h3>

                  <p>Unable to load city comparison data.</p>
                </div>
              )}
            </div>
          </div>

          {/* =================================================
              AI RECOMMENDATIONS
          ================================================= */}

          <div className="glass-card recommend-section">
            <RecommendationBox activities={activities} />
          </div>
        </div>
      </div>
    </>
  );
}
