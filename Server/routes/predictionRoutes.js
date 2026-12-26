const express = require("express");
const { execFile, spawn } = require("child_process");
const path = require("path");

const Activity = require("../models/Activity");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// WEEKLY PREDICTION USING SAMPLE DATA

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
        const prediction = JSON.parse(stdout);

        return res.status(200).json(prediction);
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
        return res.status(500).json({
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

module.exports = router;
