const mongoose = require("mongoose");

const heroBannerSchema = new mongoose.Schema(
  {
    badge: {
      type: String,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subtitle: {
      type: String,
      required: true,
      trim: true,
    },
    desktopImage: {
      type: String, // Cloudinary URL
      required: true,
    },
    mobileImage: {
      type: String, // Optional mobile image Cloudinary URL
      trim: true,
    },
    overlayColor: {
      type: String,
      default: "Blue", // Black, Blue, Gold, Custom hex
    },
    overlayOpacity: {
      type: Number,
      default: 40, // 0 to 100 percentage
    },
    textAlignment: {
      type: String,
      enum: ["Left", "Center", "Right"],
      default: "Left",
    },
    buttons: [
      {
        text: {
          type: String,
          required: true,
        },
        link: {
          type: String,
          required: true,
        },
        style: {
          type: String,
          enum: ["Primary", "Secondary", "Outline"],
          default: "Primary",
        },
        openInNewTab: {
          type: Boolean,
          default: false,
        },
      },
    ],
    displayOrder: {
      type: Number,
      default: 0,
    },
    autoSlideEnabled: {
      type: Boolean,
      default: true,
    },
    autoSlideDuration: {
      type: Number,
      default: 6000,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("HeroBanner", heroBannerSchema);
