const mongoose = require("mongoose");

const contactSettingsSchema = new mongoose.Schema(
  {
    officeAddress: {
      type: String,
      default: "",
    },
    phone1: {
      type: String,
      default: "",
    },
    phone2: {
      type: String,
      default: "",
    },
    email: {
      type: String,
      default: "",
    },
    workingHours: {
      type: String,
      default: "",
    },
    googleMapEmbed: {
      type: String,
      default: "",
    },
    facebookLink: {
      type: String,
      default: "",
    },
    facebookEnabled: {
      type: Boolean,
      default: true,
    },
    instagramLink: {
      type: String,
      default: "",
    },
    instagramEnabled: {
      type: Boolean,
      default: true,
    },
    twitterLink: {
      type: String,
      default: "",
    },
    twitterEnabled: {
      type: Boolean,
      default: true,
    },
    linkedinLink: {
      type: String,
      default: "",
    },
    linkedinEnabled: {
      type: Boolean,
      default: true,
    },
    youtubeLink: {
      type: String,
      default: "",
    },
    youtubeEnabled: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "ContactSettings",
  contactSettingsSchema
);