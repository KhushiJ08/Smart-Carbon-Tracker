import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import "./TravelTracker.css";

const API =
  process.env.NODE_ENV === "development"
    ? "http://localhost:5000"
    : "https://smart-carbon-tracker-backend.onrender.com";

const transportModes = [
  { value: "car", label: "Car" },
  { value: "two-wheeler", label: "Two-wheeler" },
  { value: "bus", label: "Bus / Public Transport" },
  { value: "ev", label: "Electric Vehicle" },
  { value: "bicycle", label: "Bicycle" },
  { value: "walking", label: "Walking" },
];

export default function TravelTracker() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [transportMode, setTransportMode] = useState("car");
  const [vehicleType, setVehicleType] = useState("petrol");
  const [passengerCount, setPassengerCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [routeData, setRouteData] = useState(null);
  const [calculation, setCalculation] = useState(null);
  const [comparison, setComparison] = useState([]);
  const [recommendation, setRecommendation] = useState("");
  const [travelHistory, setTravelHistory] = useState([]);

  const getUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  };

  const loadTravelHistory = async () => {
    try {
      const user = getUser();

      if (!user?.token) {
        setTravelHistory([]);
        return;
      }

      const response = await axios.get(`${API}/api/travel/history`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      setTravelHistory(
        Array.isArray(response.data?.data) ? response.data.data : [],
      );

      console.log("Travel history returned by API:", response.data);
    } catch (err) {
      console.error("Travel history error:", err.response?.data || err.message);
      setTravelHistory([]);
    }
  };

  useEffect(() => {
    loadTravelHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const geocodeLocation = async (location) => {
    const response = await axios.get(
      "https://geocoding-api.open-meteo.com/v1/search",
      {
        params: {
          name: location,
          count: 1,
          language: "en",
          format: "json",
        },
      },
    );

    const results = response.data?.results;

    if (!Array.isArray(results) || results.length === 0) {
      throw new Error(`Unable to identify location: ${location}`);
    }

    const result = results[0];

    return {
      latitude: result.latitude,
      longitude: result.longitude,
      name: result.name || location,
    };
  };

  const calculateTravel = async (event) => {
    event.preventDefault();

    setError("");
    setRouteData(null);
    setCalculation(null);
    setComparison([]);
    setRecommendation("");

    const start = String(origin ?? "").trim();
    const end = String(destination ?? "").trim();

    if (!start || !end) {
      setError("Please enter valid starting and destination locations.");
      return;
    }

    const passengers = Number(passengerCount);

    if (!Number.isFinite(passengers) || passengers < 1) {
      setError("Passenger count must be at least 1.");
      return;
    }

    try {
      setLoading(true);

      const originLocation = await geocodeLocation(start);
      const destinationLocation = await geocodeLocation(end);

      const routeResponse = await axios.post(`${API}/api/travel/route`, {
        origin: [
          Number(originLocation.longitude),
          Number(originLocation.latitude),
        ],
        destination: [
          Number(destinationLocation.longitude),
          Number(destinationLocation.latitude),
        ],
        transportMode,
      });

      if (!routeResponse.data?.success) {
        throw new Error(
          routeResponse.data?.message || "Unable to calculate route.",
        );
      }

      const route = routeResponse.data.data;

      if (
        !route ||
        !Number.isFinite(Number(route.distance)) ||
        Number(route.distance) < 0
      ) {
        throw new Error("The route service returned an invalid distance.");
      }

      setRouteData({
        ...route,
        origin: originLocation.name,
        destination: destinationLocation.name,
      });

      const calculationResponse = await axios.post(
        `${API}/api/travel/calculate`,
        {
          distance: Number(route.distance),
          transportMode,
          vehicleType,
          passengerCount: passengers,
        },
      );

      if (!calculationResponse.data?.success) {
        throw new Error(
          calculationResponse.data?.message || "Unable to calculate emissions.",
        );
      }

      const emission = calculationResponse.data.data;

      if (!emission || !Number.isFinite(Number(emission.totalEmission))) {
        throw new Error("The emission service returned an invalid result.");
      }

      setCalculation(emission);

      try {
        const comparisonResponse = await axios.post(
          `${API}/api/travel/compare`,
          {
            distance: Number(route.distance),
            passengerCount: passengers,
          },
        );

        if (comparisonResponse.data?.success) {
          setComparison(comparisonResponse.data.data || []);
        }
      } catch (comparisonError) {
        console.error("Transport comparison error:", comparisonError);
      }

      try {
        const recommendationResponse = await axios.post(
          `${API}/api/travel/recommendation`,
          {
            distance: Number(route.distance),
            currentMode: transportMode,
            passengerCount: passengers,
          },
        );

        if (recommendationResponse.data?.success) {
          setRecommendation(
            recommendationResponse.data.data?.recommendation || "",
          );
        }
      } catch (recommendationError) {
        console.error("Travel recommendation error:", recommendationError);
      }
    } catch (err) {
      console.error(
        "Travel calculation error:",
        err.response?.data || err.message,
      );

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to calculate travel emissions. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const saveTravel = async () => {
    if (!routeData || !calculation) {
      setError("Calculate the journey before saving it.");
      return;
    }

    const user = getUser();

    if (!user?.token) {
      setError("Please log in before saving your travel history.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const travelData = {
        origin: routeData.origin,
        destination: routeData.destination,
        distance: Number(routeData.distance),
        duration: Number(routeData.duration) || 0,
        transportMode,
        vehicleType,
        passengerCount: Number(passengerCount),
        emissionFactor: Number(calculation.emissionFactor),
        estimatedEmission: Number(calculation.totalEmission),
      };

      const response = await axios.post(`${API}/api/travel`, travelData, {
        headers: {
          Authorization: `Bearer ${user.token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Unable to save travel record.",
        );
      }

      console.log("Travel record saved:", response.data);

      await loadTravelHistory();

      window.alert("Travel record saved successfully.");
    } catch (err) {
      console.error("Save travel error:", err.response?.data || err.message);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save travel record.",
      );
    } finally {
      setSaving(false);
    }
  };

  const formatNumber = (value, decimals = 2) => {
    const number = Number(value);

    return Number.isFinite(number) ? number.toFixed(decimals) : "0.00";
  };

  return (
    <>
      <Navbar />

      <div className="travel-page">
        <div className="travel-container">
          <div className="travel-header">
            <h1>Travel Emission Tracker</h1>
            <p>
              Calculate route distance, travel emissions, and sustainable
              alternatives.
            </p>
          </div>

          <div className="travel-card">
            <h2>🚗 Plan Your Journey</h2>

            <form onSubmit={calculateTravel}>
              <div className="travel-field">
                <label>Origin</label>
                <input
                  type="text"
                  placeholder="Enter starting location"
                  value={origin}
                  onChange={(event) => setOrigin(event.target.value)}
                  required
                />
              </div>

              <div className="travel-field">
                <label>Destination</label>
                <input
                  type="text"
                  placeholder="Enter destination"
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                  required
                />
              </div>

              <div className="travel-field">
                <label>Transport Mode</label>
                <select
                  value={transportMode}
                  onChange={(event) => setTransportMode(event.target.value)}
                >
                  {transportModes.map((mode) => (
                    <option key={mode.value} value={mode.value}>
                      {mode.label}
                    </option>
                  ))}
                </select>
              </div>

              {(transportMode === "car" || transportMode === "two-wheeler") && (
                <div className="travel-field">
                  <label>Vehicle Type</label>
                  <select
                    value={vehicleType}
                    onChange={(event) => setVehicleType(event.target.value)}
                  >
                    <option value="petrol">Petrol</option>
                    <option value="diesel">Diesel</option>
                    <option value="electric">Electric</option>
                  </select>
                </div>
              )}

              {transportMode === "bus" && (
                <div className="travel-field">
                  <label>Vehicle Type</label>
                  <select
                    value={vehicleType}
                    onChange={(event) => setVehicleType(event.target.value)}
                  >
                    <option value="public">Public Transport</option>
                  </select>
                </div>
              )}

              <div className="travel-field">
                <label>Number of Passengers</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={passengerCount}
                  onChange={(event) => setPassengerCount(event.target.value)}
                  required
                />
              </div>

              {error && (
                <div className="travel-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="travel-button"
                disabled={loading}
              >
                {loading ? "Calculating..." : "Calculate Travel Emissions"}
              </button>
            </form>
          </div>

          {routeData && (
            <div className="travel-card">
              <h2>🗺️ Route Information</h2>

              <div className="travel-results">
                <div>
                  <strong>Route</strong>
                  <span>
                    {routeData.origin} → {routeData.destination}
                  </span>
                </div>

                <div>
                  <strong>Distance</strong>
                  <span>{formatNumber(routeData.distance)} km</span>
                </div>

                <div>
                  <strong>Estimated Travel Time</strong>
                  <span>{formatNumber(routeData.duration)} minutes</span>
                </div>

                <div>
                  <strong>Transport Mode</strong>
                  <span>
                    {transportModes.find((mode) => mode.value === transportMode)
                      ?.label || transportMode}
                  </span>
                </div>
              </div>
            </div>
          )}

          {calculation && (
            <div className="travel-card">
              <h2>🌱 Carbon Calculation</h2>

              <div className="travel-results">
                <div>
                  <strong>Emission Factor</strong>
                  <span>
                    {formatNumber(calculation.emissionFactor, 4)} kg CO₂e/km
                  </span>
                </div>

                <div>
                  <strong>Estimated CO₂</strong>
                  <span className="travel-highlight">
                    {formatNumber(calculation.totalEmission)} kg CO₂e
                  </span>
                </div>

                <div>
                  <strong>CO₂ per Passenger</strong>
                  <span>
                    {formatNumber(calculation.emissionPerPassenger)} kg CO₂e
                  </span>
                </div>
              </div>

              <button
                className="travel-save-button"
                onClick={saveTravel}
                disabled={saving}
              >
                {saving ? "Saving..." : "💾 Save Travel Record"}
              </button>
            </div>
          )}

          {comparison.length > 0 && (
            <div className="travel-card">
              <h2>🌍 Travel Mode Comparison</h2>

              <div className="comparison-list">
                {comparison.map((item, index) => (
                  <div
                    className="comparison-item"
                    key={item.transportMode || index}
                  >
                    <div>
                      <strong>
                        {transportModes.find(
                          (mode) => mode.value === item.transportMode,
                        )?.label || item.transportMode}
                      </strong>
                      <span>
                        {formatNumber(item.emissionFactor, 4)} kg CO₂e/km
                      </span>
                    </div>

                    <div className="comparison-emission">
                      <strong>
                        {formatNumber(item.totalEmission)} kg CO₂e
                      </strong>
                      <span>
                        {formatNumber(item.emissionPerPassenger)} kg/passenger
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recommendation && (
            <div className="travel-card recommendation-card">
              <h2>🌱 Sustainable Travel Recommendation</h2>
              <p>{recommendation}</p>
            </div>
          )}

          <div className="travel-card travel-history">
            <h2>📋 Travel History</h2>

            {travelHistory.length === 0 ? (
              <p>No travel records found.</p>
            ) : (
              <div className="history-table-wrapper">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Route</th>
                      <th>Mode</th>
                      <th>Distance</th>
                      <th>CO₂</th>
                    </tr>
                  </thead>

                  <tbody>
                    {travelHistory.map((travel) => (
                      <tr key={travel._id}>
                        <td>
                          {travel.createdAt
                            ? new Date(travel.createdAt).toLocaleDateString()
                            : "-"}
                        </td>

                        <td>
                          {travel.origin} → {travel.destination}
                        </td>

                        <td>
                          {transportModes.find(
                            (mode) => mode.value === travel.transportMode,
                          )?.label || travel.transportMode}
                        </td>

                        <td>{formatNumber(travel.distance)} km</td>

                        <td>{formatNumber(travel.estimatedEmission)} kg</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
