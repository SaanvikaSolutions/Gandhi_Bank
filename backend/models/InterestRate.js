const mongoose = require("mongoose");

const interestRateSchema = new mongoose.Schema(
  {
    savingsRate: {
      type: String,
      default: "3.00%",
    },
    savingsDescription: {
      type: String,
      default: "Daily balance basis, credited quarterly",
    },
    depositRates: [
      {
        period: { type: String, required: true },
        general: { type: String, required: true },
        senior: { type: String, required: true },
        highlight: { type: Boolean, default: false },
      }
    ],
    loanRates: [
      {
        type: { type: String, required: true },
        rate: { type: String, required: true },
        fee: { type: String, required: true },
      }
    ],
    terms: {
      type: [String],
      default: [
        "Interest rates are subject to change without prior notice.",
        "Premature withdrawal of Fixed Deposits will attract a penalty as per bank policy.",
        "TDS will be applicable as per Income Tax rules.",
        "Senior citizen rates are applicable only to domestic residents above the age of 60."
      ]
    },
    lastUpdated: {
      type: String,
      default: "May 15, 2026",
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("InterestRate", interestRateSchema);
