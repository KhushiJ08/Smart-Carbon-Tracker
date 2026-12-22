const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    activity: {
      type: String,
      trim: true,
      default: "",
    },
    emission: {
      type: Number,
      required: true,
    },
    consumption: {
      type: Number,
      min: 0,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Activity", activitySchema);
