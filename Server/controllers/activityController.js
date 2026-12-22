const Activity = require("../models/Activity");

// Add Activity
const addActivity = async (req, res) => {
  try {
    const { activity, category, emission, consumption, date } = req.body;

    if (!activity || !category || emission === undefined || emission === "") {
      return res.status(400).json({
        success: false,
        message: "Activity name, category and emission are required",
      });
    }

    if (!Number.isFinite(Number(emission)) || Number(emission) < 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid emission value",
      });
    }

    if (
      consumption !== undefined &&
      consumption !== "" &&
      (!Number.isFinite(Number(consumption)) || Number(consumption) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid consumption value",
      });
    }

    const newActivity = await Activity.create({
      userId: req.user.userId,
      activity: activity.trim(),
      category,
      emission: Number(emission),
      ...(consumption !== undefined && consumption !== ""
        ? { consumption: Number(consumption) }
        : {}),
      date: date || new Date(),
    });

    res.status(201).json({
      success: true,
      activity: newActivity,
    });
  } catch (error) {
    console.error("Add Activity Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Activities
const getActivities = async (req, res) => {
  try {
    const activities = await Activity.find().sort({
      date: -1,
    });

    res.status(200).json(activities);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Activities By User
const getActivitiesByUser = async (req, res) => {
  try {
    const activities = await Activity.find({
      userId: req.params.userId,
    }).sort({
      date: -1,
    });

    res.status(200).json(activities);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Activity
const updateActivity = async (req, res) => {
  try {
    const allowedFields = [
      "activity",
      "category",
      "emission",
      "consumption",
      "date",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const activity = await Activity.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.userId,
      },
      updates,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found",
      });
    }

    res.status(200).json({
      success: true,
      activity,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Activity
const deleteActivity = async (req, res) => {
  try {
    const activity = await Activity.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Activity deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addActivity,
  getActivities,
  getActivitiesByUser,
  updateActivity,
  deleteActivity,
};
