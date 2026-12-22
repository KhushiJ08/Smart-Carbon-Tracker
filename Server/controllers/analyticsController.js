const Activity = require("../models/Activity");

const getUserActivities = async (req, res) => {
  const userId = req.user?.userId || req.user?._id;

  if (!userId) {
    throw new Error("User authentication required");
  }

  const filter = { userId };

  const { startDate, endDate, category } = req.query;

  if (startDate || endDate) {
    filter.createdAt = {};

    if (startDate) {
      const start = new Date(startDate);

      if (isNaN(start.getTime())) {
        throw new Error("Invalid start date");
      }

      filter.createdAt.$gte = start;
    }

    if (endDate) {
      const end = new Date(endDate);

      if (isNaN(end.getTime())) {
        throw new Error("Invalid end date");
      }

      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  if (category && category.toLowerCase() !== "all") {
    filter.category = category;
  }

  return Activity.find(filter).sort({ createdAt: 1 });
};

const getTotalEmission = async (req, res) => {
  try {
    const activities = await getUserActivities(req, res);

    const total = activities.reduce(
      (sum, activity) => sum + (Number(activity.emission) || 0),
      0,
    );

    res.json({
      total: Number(total.toFixed(2)),
      unit: "kg CO2e",
      activityCount: activities.length,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getCategoryEmission = async (req, res) => {
  try {
    const activities = await getUserActivities(req, res);

    const result = {};

    activities.forEach((activity) => {
      const category = activity.category || "other";
      const emission = Number(activity.emission) || 0;

      result[category] = (result[category] || 0) + emission;
    });

    const total = Object.values(result).reduce((sum, value) => sum + value, 0);

    const categories = Object.entries(result).map(([category, emission]) => ({
      category,
      emission: Number(emission.toFixed(2)),
      percentage: total > 0 ? Number(((emission / total) * 100).toFixed(2)) : 0,
    }));

    res.json({
      total: Number(total.toFixed(2)),
      categories,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getTrends = async (req, res) => {
  try {
    const activities = await getUserActivities(req, res);

    const period = req.query.period || "daily";
    const data = {};

    activities.forEach((activity) => {
      const date = new Date(activity.createdAt);

      if (isNaN(date.getTime())) return;

      let label;

      if (period === "weekly") {
        const weekStart = new Date(date);
        const day = weekStart.getDay();

        weekStart.setDate(weekStart.getDate() - day);
        weekStart.setHours(0, 0, 0, 0);

        label = weekStart.toISOString().split("T")[0];
      } else if (period === "monthly") {
        label = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
          2,
          "0",
        )}`;
      } else {
        label = date.toISOString().split("T")[0];
      }

      data[label] = (data[label] || 0) + (Number(activity.emission) || 0);
    });

    const labels = Object.keys(data).sort();

    res.json({
      period,
      labels,
      values: labels.map((label) => Number(data[label].toFixed(2))),
      unit: "kg CO2e",
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getComparison = async (req, res) => {
  try {
    const userId = req.user?.userId || req.user?._id;

    if (!userId) {
      throw new Error("User authentication required");
    }

    const period = req.query.period || "monthly";

    const now = new Date();
    let currentStart;
    let previousStart;
    let previousEnd;

    if (period === "weekly") {
      currentStart = new Date(now);
      const day = currentStart.getDay();

      currentStart.setDate(currentStart.getDate() - day);
      currentStart.setHours(0, 0, 0, 0);

      previousStart = new Date(currentStart);
      previousStart.setDate(previousStart.getDate() - 7);

      previousEnd = new Date(currentStart);
      previousEnd.setMilliseconds(-1);
    } else {
      currentStart = new Date(now.getFullYear(), now.getMonth(), 1);

      previousStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

      previousEnd = new Date(currentStart);
      previousEnd.setMilliseconds(-1);
    }

    const activities = await Activity.find({
      userId,
      createdAt: {
        $gte: previousStart,
        $lte: now,
      },
    });

    let currentTotal = 0;
    let previousTotal = 0;

    activities.forEach((activity) => {
      const date = new Date(activity.createdAt);
      const emission = Number(activity.emission) || 0;

      if (date >= currentStart) {
        currentTotal += emission;
      } else if (date >= previousStart && date <= previousEnd) {
        previousTotal += emission;
      }
    });

    const percentageChange =
      previousTotal === 0
        ? null
        : ((currentTotal - previousTotal) / previousTotal) * 100;

    res.json({
      period,
      currentTotal: Number(currentTotal.toFixed(2)),
      previousTotal: Number(previousTotal.toFixed(2)),
      percentageChange:
        percentageChange === null ? null : Number(percentageChange.toFixed(2)),
      message:
        previousTotal === 0
          ? "No previous-period data available for comparison"
          : percentageChange > 0
            ? "Emissions increased"
            : percentageChange < 0
              ? "Emissions decreased"
              : "Emissions remained unchanged",
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getInsights = async (req, res) => {
  try {
    const activities = await getUserActivities(req, res);

    if (activities.length === 0) {
      return res.json({
        message: "No data available",
        totalEmission: 0,
        activityCount: 0,
      });
    }

    let totalEmission = 0;
    const categoryCount = {};
    const categoryEmission = {};
    const dailyEmission = {};

    activities.forEach((activity) => {
      const emission = Number(activity.emission) || 0;
      const category = activity.category || "other";
      const date = new Date(activity.createdAt);

      totalEmission += emission;

      categoryCount[category] = (categoryCount[category] || 0) + 1;

      categoryEmission[category] = (categoryEmission[category] || 0) + emission;

      if (!isNaN(date.getTime())) {
        const dateLabel = date.toISOString().split("T")[0];

        dailyEmission[dateLabel] = (dailyEmission[dateLabel] || 0) + emission;
      }
    });

    const mostUsedCategory = Object.keys(categoryCount).reduce((a, b) =>
      categoryCount[a] > categoryCount[b] ? a : b,
    );

    const highestDay = Object.entries(dailyEmission).sort(
      (a, b) => b[1] - a[1],
    )[0];

    res.json({
      totalEmission: Number(totalEmission.toFixed(2)),
      activityCount: activities.length,
      averageEmission: Number((totalEmission / activities.length).toFixed(2)),
      mostUsedCategory,
      highestEmissionDay: highestDay
        ? {
            date: highestDay[0],
            emission: Number(highestDay[1].toFixed(2)),
          }
        : null,
      categoryEmission,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getTopActivities = async (req, res) => {
  try {
    const activities = await getUserActivities(req, res);

    const grouped = {};

    activities.forEach((activity) => {
      const name =
        activity.activityType ||
        activity.activity ||
        activity.type ||
        activity.name ||
        activity.category ||
        "Other";

      grouped[name] = (grouped[name] || 0) + (Number(activity.emission) || 0);
    });

    const topActivities = Object.entries(grouped)
      .map(([activity, emission]) => ({
        activity,
        emission: Number(emission.toFixed(2)),
      }))
      .sort((a, b) => b.emission - a.emission)
      .slice(0, 5);

    res.json({ topActivities });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getRecommendations = async (req, res) => {
  try {
    const activities = await getUserActivities(req, res);

    let transport = 0;
    let electricity = 0;
    let fuel = 0;

    const total = activities.reduce(
      (sum, activity) => sum + (Number(activity.emission) || 0),
      0,
    );

    activities.forEach((activity) => {
      const category = (activity.category || "").toLowerCase();
      const emission = Number(activity.emission) || 0;

      if (category === "transport") transport += emission;
      if (category === "electricity") electricity += emission;
      if (category === "fuel") fuel += emission;
    });

    const recommendations = [];

    if (total > 0) {
      if (transport > 0.4 * total) {
        recommendations.push({
          category: "Transport",
          tip: "Use public transport or carpool",
          reduction: "10-20%",
        });
      }

      if (electricity > 0.4 * total) {
        recommendations.push({
          category: "Electricity",
          tip: "Use energy-efficient appliances",
          reduction: "5-15%",
        });
      }

      if (fuel > 0.3 * total) {
        recommendations.push({
          category: "Fuel",
          tip: "Reduce fuel usage",
          reduction: "5-10%",
        });
      }
    }

    res.json({
      transport: Number(transport.toFixed(2)),
      electricity: Number(electricity.toFixed(2)),
      fuel: Number(fuel.toFixed(2)),
      total: Number(total.toFixed(2)),
      recommendations,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getSustainabilityScore = async (req, res) => {
  try {
    const activities = await getUserActivities(req, res);

    if (activities.length === 0) {
      return res.json({
        score: null,
        message: "Insufficient data to calculate sustainability score",
      });
    }

    const totalEmission = activities.reduce(
      (sum, activity) => sum + (Number(activity.emission) || 0),
      0,
    );

    const dates = activities
      .map((activity) => new Date(activity.createdAt))
      .filter((date) => !isNaN(date.getTime()));

    if (dates.length === 0) {
      return res.json({
        score: null,
        message: "Insufficient date information",
      });
    }

    const firstDate = new Date(
      Math.min(...dates.map((date) => date.getTime())),
    );

    const lastDate = new Date(Math.max(...dates.map((date) => date.getTime())));

    const days = Math.max(
      1,
      Math.ceil((lastDate - firstDate) / (1000 * 60 * 60 * 24)) + 1,
    );

    const averageDailyEmission = totalEmission / days;

    let score;

    if (averageDailyEmission <= 2) score = 100;
    else if (averageDailyEmission <= 5) score = 80;
    else if (averageDailyEmission <= 10) score = 60;
    else if (averageDailyEmission <= 20) score = 40;
    else score = 20;

    res.json({
      score,
      totalEmission: Number(totalEmission.toFixed(2)),
      averageDailyEmission: Number(averageDailyEmission.toFixed(2)),
      periodDays: days,
      unit: "kg CO2e/day",
      message:
        "Preliminary project-level sustainability score. Not a certified environmental rating.",
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const downloadReport = async (req, res) => {
  try {
    const activities = await getUserActivities(req, res);

    if (activities.length === 0) {
      return res.status(404).json({
        message: "No activity data available for this report",
      });
    }

    const rows = [["Date", "Category", "Activity", "Emission (kg CO2e)"]];

    activities.forEach((activity) => {
      rows.push([
        activity.createdAt
          ? new Date(activity.createdAt).toISOString().split("T")[0]
          : "",
        activity.category || "other",
        activity.activityType ||
          activity.activity ||
          activity.type ||
          activity.name ||
          "",
        Number(activity.emission || 0).toFixed(2),
      ]);
    });

    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="carbon-emission-report.csv"',
    );

    res.send("\uFEFF" + csv);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getTotalEmission,
  getCategoryEmission,
  getTrends,
  getComparison,
  getInsights,
  getTopActivities,
  getRecommendations,
  getSustainabilityScore,
  downloadReport,
};
