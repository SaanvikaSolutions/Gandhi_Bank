const mongoose = require("mongoose");

const downloadSchema = new mongoose.Schema(
  {
    title: String,
    category: String,
    fileName: String,
    fileUrl: String,
    fileSize: String,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Download",
  downloadSchema
);