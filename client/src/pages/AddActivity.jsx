import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const AddActivity = () => {
  const navigate = useNavigate();

  const [category, setCategory] = useState("");
  const [activity, setActivity] = useState("");
  const [emission, setEmission] = useState("");
  const [consumption, setConsumption] = useState("");
  const [loading, setLoading] = useState(false);

  const getInputLabel = () => {
    switch (category) {
      case "Transport":
        return "Distance Travelled (km)";
      case "Electricity":
        return "Electricity Consumed (kWh)";
      case "Fuel":
        return "Fuel Consumed (litres)";
      default:
        return "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!category || !activity.trim() || emission === "") {
      alert("Please fill all required fields");
      return;
    }

    if (!Number.isFinite(Number(emission)) || Number(emission) < 0) {
      alert("Please enter a valid emission value");
      return;
    }

    if (
      ["Transport", "Electricity", "Fuel"].includes(category) &&
      (consumption === "" ||
        !Number.isFinite(Number(consumption)) ||
        Number(consumption) < 0)
    ) {
      alert("Please enter a valid consumption value");
      return;
    }

    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!user?.token) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);

      const activityData = {
        activity: activity.trim(),
        category,
        emission: Number(emission),
        date: new Date(),
      };

      if (["Transport", "Electricity", "Fuel"].includes(category)) {
        activityData.consumption = Number(consumption);
      }

      const response = await API.post("/activities/add", activityData);

      console.log("Activity saved:", response.data);

      alert("Activity added successfully");

      navigate("/dashboard");
    } catch (error) {
      console.error(
        "Add activity error:",
        error.response?.data || error.message,
      );

      if (error.response?.status === 401) {
        alert("Your session has expired. Please login again.");
        localStorage.removeItem("user");
        navigate("/login");
      } else {
        alert(
          error.response?.data?.message ||
            "Failed to add activity. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    padding: "12px",
    borderRadius: "8px",
    fontSize: "16px",
    background: "white",
    color: "black",
    border: "1px solid #ccc",
    width: "100%",
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundImage:
          "url('https://images.unsplash.com/photo-1448375240586-882707db888b')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "24px",
        boxSizing: "border-box",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: "rgba(0,0,0,0.82)",
          padding: "32px",
          borderRadius: "20px",
          width: "380px",
          maxWidth: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
          color: "white",
          boxShadow: "0 0 15px rgba(0,0,0,0.5)",
        }}
      >
        <h2 style={{ textAlign: "center" }}>Add Daily Activity</h2>

        <label htmlFor="category">Category</label>

        <select
          id="category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setConsumption("");
          }}
          style={inputStyle}
          required
          disabled={loading}
        >
          <option value="">Select Category</option>
          <option value="Transport">Transport</option>
          <option value="Electricity">Electricity</option>
          <option value="Food">Food</option>
          <option value="Fuel">Fuel</option>
          <option value="Travel">Travel</option>
        </select>

        <label htmlFor="activity">Activity Name</label>

        <input
          id="activity"
          type="text"
          value={activity}
          onChange={(e) => setActivity(e.target.value)}
          placeholder="e.g. Bus commute, Home electricity"
          style={inputStyle}
          maxLength={100}
          required
          disabled={loading}
        />

        {getInputLabel() && (
          <>
            <label htmlFor="consumption">{getInputLabel()}</label>

            <input
              id="consumption"
              type="number"
              min="0"
              step="any"
              value={consumption}
              onChange={(e) => setConsumption(e.target.value)}
              placeholder={`Enter ${getInputLabel().toLowerCase()}`}
              style={inputStyle}
              required
              disabled={loading}
            />
          </>
        )}

        <label htmlFor="emission">Emission (kg CO₂)</label>

        <input
          id="emission"
          type="number"
          min="0"
          step="any"
          value={emission}
          onChange={(e) => setEmission(e.target.value)}
          placeholder="Enter emission"
          style={inputStyle}
          required
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "14px",
            border: "none",
            borderRadius: "8px",
            background: "#9BE67A",
            color: "#111",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Saving..." : "Save Activity"}
        </button>
      </form>
    </div>
  );
};

export default AddActivity;
