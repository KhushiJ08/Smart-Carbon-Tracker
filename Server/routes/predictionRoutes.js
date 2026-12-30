const express = require("express");
const { execFile, spawn } = require("child_process");
const path = require("path");

const Activity = require("../models/Activity");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/weekly", (req, res) => {
  const pythonPath = process.env.PYTHON_PATH || "python";
  const scriptPath = path.join(__dirname, "../../ai/weekly_forecast_api.py");

  execFile(
    pythonPath,
    [scriptPath],
    { timeout: 30000 },
    (error, stdout, stderr) => {
      if (error) {
        console.error("Prediction Error:", stderr || error.message);
        return res.status(500).json({
          success: false,
          message: "Unable to generate weekly prediction",
        });
      }

      try {
        return res.status(200).json(JSON.parse(stdout));
      } catch (parseError) {
        console.error("Invalid Python output:", stdout);
        return res.status(500).json({
          success: false,
          message: "Invalid prediction response",
        });
      }
    },
  );
});

// PERSONALIZED PREDICTION USING MONGODB DATA

router.get("/personalized", protect, async (req, res) => {
  try {
    const userId = String(req.user.id || req.user._id || req.user.userId || "");

    if (!userId || userId === "undefined") {
      return res.status(401).json({
        success: false,
        message: "User ID not found in authentication token",
      });
    }

    const dailyHistory = await Activity.aggregate([
      {
        $match: {
          userId: userId,
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$date",
              timezone: "UTC",
            },
          },
          emission: {
            $sum: "$emission",
          },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]);

    if (dailyHistory.length < 7) {
      return res.status(400).json({
        success: false,
        message:
          "Insufficient activity history. At least 7 recorded days are required.",
      });
    }

    const pythonPath = process.env.PYTHON_PATH || "python";
    const scriptPath = path.join(
      __dirname,
      "../../ai/personalized_forecast.py",
    );

    const pythonProcess = spawn(pythonPath, [scriptPath]);

    let output = "";
    let errorOutput = "";

    pythonProcess.stdout.on("data", (data) => {
      output += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    pythonProcess.on("error", (error) => {
      console.error("Python Process Error:", error.message);

      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: "Unable to start Python forecasting service",
        });
      }
    });

    pythonProcess.on("close", (code) => {
      if (res.headersSent) return;

      if (code !== 0) {
        console.error("Python Error:", errorOutput);
        return res.status(500).json({
          success: false,
          message: "Prediction generation failed",
        });
      }

      try {
        const result = JSON.parse(output);

        if (!result.success) {
          return res.status(400).json(result);
        }

        return res.status(200).json(result);
      } catch (error) {
        console.error("JSON Parsing Error:", error.message);
        return res.status(500).json({
          success: false,
          message: "Invalid prediction response",
        });
      }
    });

    pythonProcess.stdin.write(
      JSON.stringify(
        dailyHistory.map((item) => ({
          date: item._id,
          emission: item.emission,
        })),
      ),
    );

    pythonProcess.stdin.end();
  } catch (error) {
    console.error("Personalized Prediction Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch personalized predictions",
    });
  }
});

// AUTHENTIC DATASET-BASED ELECTRICITY FORECAST

router.get("/energy-forecast", (req, res) => {
  const pythonPath = process.env.PYTHON_PATH || "python";

  const scriptPath = path.join(
    __dirname,
    "../../ai/real_energy_forecast_api.py",
  );

  execFile(
    pythonPath,
    [scriptPath],
    {
      timeout: 60000,
      maxBuffer: 1024 * 1024,
    },
    (error, stdout, stderr) => {
      if (error) {
        console.error("Energy Forecast Error:", stderr || error.message);

        return res.status(500).json({
          success: false,
          message: "Unable to generate electricity forecast",
        });
      }

      try {
        const result = JSON.parse(stdout);

        if (!result.success) {
          return res.status(500).json(result);
        }

        return res.status(200).json(result);
      } catch (parseError) {
        console.error("Invalid Python output:", stdout);

        return res.status(500).json({
          success: false,
          message: "Invalid electricity forecast response",
        });
      }
    },
  );
});

// TRANSPORT CO2 EMISSION PREDICTION

router.post("/transport", (req, res) => {
  const pythonPath = process.env.PYTHON_PATH || "python";

  const scriptPath = path.join(
    __dirname,
    "../../ai/transport_prediction_api.py",
  );

  const requiredFields = [
    "Make",
    "Model",
    "Vehicle Class",
    "Engine Size(L)",
    "Cylinders",
    "Transmission",
    "Fuel Type",
    "Fuel Consumption City (L/100 km)",
    "Fuel Consumption Hwy (L/100 km)",
    "Fuel Consumption Comb (L/100 km)",
    "Fuel Consumption Comb (mpg)",
  ];

  const missingFields = requiredFields.filter(
    (field) => req.body[field] === undefined || req.body[field] === null,
  );

  if (missingFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Missing vehicle information",
      missingFields,
    });
  }

  const pythonProcess = spawn(pythonPath, [scriptPath]);

  let output = "";
  let errorOutput = "";

  pythonProcess.stdout.on("data", (data) => {
    output += data.toString();
  });

  pythonProcess.stderr.on("data", (data) => {
    errorOutput += data.toString();
  });

  pythonProcess.on("error", (error) => {
    console.error("Transport Python Process Error:", error.message);

    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Unable to start transport prediction service",
      });
    }
  });

  pythonProcess.on("close", (code) => {
    if (res.headersSent) return;

    if (code !== 0) {
      console.error("Transport Prediction Error:", errorOutput);

      return res.status(500).json({
        success: false,
        message: "Transport prediction failed",
      });
    }

    try {
      const result = JSON.parse(output);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      console.error("Invalid Transport Output:", output);

      return res.status(500).json({
        success: false,
        message: "Invalid transport prediction response",
      });
    }
  });

  pythonProcess.stdin.write(JSON.stringify(req.body));
  pythonProcess.stdin.end();
});

// FOOD CARBON FOOTPRINT CALCULATOR

router.post("/food", (req, res) => {
  const pythonPath = process.env.PYTHON_PATH || "python";

  const scriptPath = path.join(
    __dirname,
    "../../ai/food_emission_calculator.py",
  );

  const { food_product, quantity } = req.body;

  if (!food_product || quantity === undefined || quantity === null) {
    return res.status(400).json({
      success: false,
      message: "Food product and quantity are required",
    });
  }

  const numericQuantity = Number(quantity);

  if (!Number.isFinite(numericQuantity) || numericQuantity <= 0) {
    return res.status(400).json({
      success: false,
      message: "Quantity must be a positive number",
    });
  }

  const pythonProcess = spawn(pythonPath, [scriptPath]);

  let output = "";
  let errorOutput = "";

  pythonProcess.stdout.on("data", (data) => {
    output += data.toString();
  });

  pythonProcess.stderr.on("data", (data) => {
    errorOutput += data.toString();
  });

  pythonProcess.on("error", (error) => {
    console.error("Food Python Process Error:", error.message);

    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Unable to start food emission calculator",
      });
    }
  });

  pythonProcess.on("close", (code) => {
    if (res.headersSent) return;

    if (code !== 0) {
      console.error("Food Calculation Error:", errorOutput);

      return res.status(500).json({
        success: false,
        message: "Food emission calculation failed",
      });
    }

    try {
      const result = JSON.parse(output);

      if (!result.success) {
        return res.status(400).json(result);
      }

      return res.status(200).json(result);
    } catch (error) {
      console.error("Invalid Food Output:", output);

      return res.status(500).json({
        success: false,
        message: "Invalid food calculation response",
      });
    }
  });

  pythonProcess.stdin.write(
    JSON.stringify({
      food_product,
      quantity: numericQuantity,
    }),
  );

  pythonProcess.stdin.end();
});

module.exports = router;
