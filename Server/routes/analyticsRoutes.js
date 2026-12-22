const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  getTotalEmission,
  getCategoryEmission,
  getTrends,
  getComparison,
  getInsights,
  getTopActivities,
  getRecommendations,
  getSustainabilityScore,
  downloadReport,
} = require("../controllers/analyticsController");

router.get("/total", protect, getTotalEmission);

router.get("/category", protect, getCategoryEmission);

router.get("/trends", protect, getTrends);

router.get("/comparison", protect, getComparison);

router.get("/insights", protect, getInsights);

router.get("/top-activities", protect, getTopActivities);

router.get("/recommendations", protect, getRecommendations);

router.get("/score", protect, getSustainabilityScore);

router.get("/report", protect, downloadReport);

router.get("/predict", protect, (req, res) => {
  res.json({
    prediction: 120,
    confidence: "High",
    message: "Temporary dummy prediction",
  });
});

module.exports = router;
