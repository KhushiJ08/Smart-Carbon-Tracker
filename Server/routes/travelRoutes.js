const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Travel = require("../models/Travel");
const { protect } = require("../middleware/authMiddleware");
const { getRoute } = require("../services/routingService");

const {
  calculateEmission,
  compareTransportModes,
  getRecommendation,
} = require("../services/carbonCalculator");

const getAuthenticatedUserId = (req) => {
  return req.user?._id || req.user?.id || req.user?.userId || null;
};

const isValidNumber = (value) => {
  return (
    value !== undefined &&
    value !== null &&
    value !== "" &&
    Number.isFinite(Number(value))
  );
};

const isValidCoordinates = (coordinates) => {
  return (
    Array.isArray(coordinates) &&
    coordinates.length === 2 &&
    coordinates.every(
      (value) => typeof value === "number" && Number.isFinite(value),
    ) &&
    coordinates[0] >= -180 &&
    coordinates[0] <= 180 &&
    coordinates[1] >= -90 &&
    coordinates[1] <= 90
  );
};

// CALCULATE ROUTE

router.post("/route", async (req, res) => {
  try {
    const { origin, destination, transportMode } = req.body || {};

    if (!isValidCoordinates(origin) || !isValidCoordinates(destination)) {
      return res.status(400).json({
        success: false,
        message: "Origin and destination must be [longitude, latitude].",
      });
    }

    const result = await getRoute({
      origin,
      destination,
      transportMode,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Route calculation error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to calculate route.",
    });
  }
});

// CALCULATE EMISSIONS

router.post("/calculate", async (req, res) => {
  try {
    const { distance, transportMode, vehicleType, passengerCount } =
      req.body || {};

    if (!isValidNumber(distance) || Number(distance) < 0) {
      return res.status(400).json({
        success: false,
        message: "A valid non-negative distance is required.",
      });
    }

    const result = calculateEmission({
      distance: Number(distance),
      transportMode,
      vehicleType,
      passengerCount: Number(passengerCount) || 1,
    });

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Emission calculation error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to calculate emissions.",
    });
  }
});

// COMPARE TRANSPORT MODES

router.post("/compare", async (req, res) => {
  try {
    const { distance, passengerCount } = req.body || {};

    if (!isValidNumber(distance) || Number(distance) < 0) {
      return res.status(400).json({
        success: false,
        message: "A valid non-negative distance is required.",
      });
    }

    const result = compareTransportModes({
      distance: Number(distance),
      passengerCount: Number(passengerCount) || 1,
    });

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Transport comparison error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to compare transport modes.",
    });
  }
});

// SUSTAINABLE TRAVEL RECOMMENDATION

router.post("/recommendation", async (req, res) => {
  try {
    const { distance, currentMode, passengerCount } = req.body || {};

    if (!isValidNumber(distance) || Number(distance) < 0) {
      return res.status(400).json({
        success: false,
        message: "A valid non-negative distance is required.",
      });
    }

    const result = getRecommendation({
      distance: Number(distance),
      currentMode,
      passengerCount: Number(passengerCount) || 1,
    });

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Recommendation error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to generate a recommendation.",
    });
  }
});

// SAVE TRAVEL RECORD

router.post("/", protect, async (req, res) => {
  try {
    const {
      origin,
      destination,
      distance,
      duration,
      transportMode,
      vehicleType,
      passengerCount,
      emissionFactor,
      estimatedEmission,
    } = req.body || {};

    const userId = getAuthenticatedUserId(req);

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        success: false,
        message: "A valid authenticated user is required.",
      });
    }

    if (
      typeof origin !== "string" ||
      !origin.trim() ||
      typeof destination !== "string" ||
      !destination.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid origin and destination are required.",
      });
    }

    if (!isValidNumber(distance) || Number(distance) < 0) {
      return res.status(400).json({
        success: false,
        message: "A valid non-negative distance is required.",
      });
    }

    if (!isValidNumber(duration) || Number(duration) < 0) {
      return res.status(400).json({
        success: false,
        message: "A valid non-negative duration is required.",
      });
    }

    const allowedModes = [
      "car",
      "two-wheeler",
      "bus",
      "bicycle",
      "walking",
      "ev",
    ];

    if (!allowedModes.includes(transportMode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid transport mode.",
      });
    }

    if (!isValidNumber(passengerCount) || Number(passengerCount) < 1) {
      return res.status(400).json({
        success: false,
        message: "Passenger count must be at least 1.",
      });
    }

    if (!isValidNumber(emissionFactor) || Number(emissionFactor) < 0) {
      return res.status(400).json({
        success: false,
        message: "A valid emission factor is required.",
      });
    }

    if (!isValidNumber(estimatedEmission) || Number(estimatedEmission) < 0) {
      return res.status(400).json({
        success: false,
        message: "A valid estimated emission is required.",
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: "The database is not connected. Please try again later.",
      });
    }

    const travel = await Travel.create({
      userId,
      origin: origin.trim(),
      destination: destination.trim(),
      distance: Number(distance),
      duration: Number(duration),
      transportMode,
      vehicleType: vehicleType || null,
      passengerCount: Number(passengerCount),
      emissionFactor: Number(emissionFactor),
      estimatedEmission: Number(estimatedEmission),
    });

    console.log("Travel record saved:", {
      travelId: travel._id.toString(),
      userId: travel.userId.toString(),
    });

    return res.status(201).json({
      success: true,
      message: "Travel record saved successfully.",
      data: travel,
    });
  } catch (error) {
    console.error("Save travel error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save travel record.",
    });
  }
});

// GET AUTHENTICATED USER'S TRAVEL HISTORY

router.get("/history", protect, async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        success: false,
        message: "A valid authenticated user is required.",
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: "The database is not connected.",
      });
    }

    const history = await Travel.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    console.error("Travel history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve travel history.",
    });
  }
});

module.exports = router;
