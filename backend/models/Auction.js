const mongoose = require("mongoose");

const auctionSchema = new mongoose.Schema(
  {
    property: {
      type: String,
      required: true,
      trim: true,
    },

    propertyType: {
      type: String,
      required: true,
      trim: true,
    },

    area: {
      type: String,
      required: true,
    },

    reservePrice: {
      type: Number,
      required: true,
    },

    auctionDate: {
      type: Date,
      required: true,
    },

    location: {
      type: String,
      required: true,
    },

    district: {
      type: String,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
    },

    image: {
      type: String,
    },

    contactPerson: {
      type: String,
    },

    contactNumber: {
      type: String,
    },

    inspectionDate: {
      type: Date,
    },

    emdAmount: {
      type: Number,
    },

    bidIncrement: {
      type: Number,
    },

    status: {
      type: String,
      enum: ["Upcoming", "Live", "Completed", "Cancelled"],
      default: "Upcoming",
    },

    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Auction", auctionSchema);