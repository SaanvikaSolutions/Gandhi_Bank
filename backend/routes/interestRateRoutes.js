const express = require("express");
const router = express.Router();

const {
  getInterestRates,
  updateInterestRates,
  createInterestRates,
} = require("../controllers/interestRateController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");

// Public - Website Interest Rates Page
router.get("/", getInterestRates);

// Admin - Create/Update Interest Rates
router.post("/", auth, adminAuth, createInterestRates);
router.put("/", auth, adminAuth, updateInterestRates);

module.exports = router;
