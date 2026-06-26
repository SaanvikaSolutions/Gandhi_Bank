const mongoose = require("mongoose");

const managementSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    position: {
      type: String,
      required: true,
      trim: true,
    },
    experience: {
      type: String,
      required: true,
      trim: true,
    },
    img: {
      type: String, // Cloudinary secure URL
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Management", managementSchema);
