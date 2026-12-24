const InterestRate = require("../models/InterestRate");
const { recordAdminActivity } = require("../utils/adminActivity");

// Values written by the former automatic seed. Keep them only to identify unpublished sample records.
const sampleDepositRates = [
  { period: "7 days to 45 days", general: "3.50%", senior: "4.00%" },
  { period: "46 days to 179 days", general: "4.50%", senior: "5.00%" },
  { period: "180 days to 210 days", general: "5.25%", senior: "5.75%" },
  { period: "211 days to less than 1 year", general: "6.00%", senior: "6.50%" },
  { period: "1 year to 2 years", general: "7.10%", senior: "7.60%", highlight: true },
  { period: "Above 2 years to 3 years", general: "7.00%", senior: "7.50%" },
  { period: "Above 3 years to 5 years", general: "6.75%", senior: "7.25%" },
  { period: "5 years to 10 years", general: "6.50%", senior: "7.00%" },
];

const sampleLoanRates = [
  { type: "Home Loan", rate: "8.40% onwards", fee: "0.50% of loan amt" },
  { type: "Personal Loan", rate: "10.50% - 15.00%", fee: "Up to 2%" },
  { type: "Vehicle Loan", rate: "8.75% onwards", fee: "Flat ₹1,500" },
  { type: "Education Loan", rate: "9.20% onwards", fee: "Nil" },
  { type: "Gold Loan", rate: "9.00% onwards", fee: "Flat ₹500" },
  { type: "Business Loan", rate: "12.00% onwards", fee: "2% of loan amt" },
];

function matchesSample(rows, sample) {
  return rows?.length === sample.length && rows.every((row, index) =>
    Object.entries(sample[index]).every(([key, value]) => row[key] === value));
}

function isSampleRecord(rates) {
  return Boolean(rates?.createdAt && rates.createdAt.getTime() === rates.updatedAt?.getTime() &&
    rates.lastUpdated === "May 15, 2026" && rates.savingsRate === "3.00%" &&
    rates.savingsDescription === "Daily balance basis, credited quarterly" &&
    matchesSample(rates.depositRates, sampleDepositRates) && matchesSample(rates.loanRates, sampleLoanRates));
}

// GET Interest Rates
exports.getInterestRates = async (req, res) => {
  res.set("Cache-Control", "no-store");
  try {
    const rates = await InterestRate.findOne();
    res.status(200).json({
      success: true,
      data: rates,
      isSample: isSampleRecord(rates),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE Interest Rates
exports.updateInterestRates = async (req, res) => {
  try {
    let rates = await InterestRate.findOne();

    if (!rates) {
      rates = await InterestRate.create(req.body);
    } else {
      Object.assign(rates, req.body);
      await rates.save();
    }

    await recordAdminActivity(req, "Interest Rates", "Updated public interest rates", "/admin/interest-rates");
    res.status(200).json({
      success: true,
      message: "Interest rates updated successfully.",
      data: rates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE Interest Rates (fallback if needed)
exports.createInterestRates = async (req, res) => {
  try {
    const existing = await InterestRate.findOne();
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Interest rates already exist.",
      });
    }

    const rates = await InterestRate.create(req.body);
    await recordAdminActivity(req, "Interest Rates", "Created public interest rates", "/admin/interest-rates");
    res.status(201).json({
      success: true,
      message: "Interest rates created successfully.",
      data: rates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
