const mongoose = require("mongoose");

const statuses = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];
const stageChange = new mongoose.Schema({
  from: { type: String, enum: statuses, required: true },
  to: { type: String, enum: statuses, required: true },
  actor: { type: String, required: true },
  at: { type: Date, required: true },
}, { _id: false });

const applicationSchema = new mongoose.Schema(
  {
    careerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Career",
      required: true,
    },

    fullName: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      required: true,
    },

    resume: {
      type: String,
      required: true,
    },

    documents: [String],

    status: {
      type: String,
      enum: statuses,
      default: "Applied",
    },
    stageHistory: { type: [stageChange], default: [] },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Application",
  applicationSchema
);
module.exports.statuses = statuses;
