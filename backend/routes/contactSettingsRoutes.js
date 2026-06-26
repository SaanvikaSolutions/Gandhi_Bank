const express = require("express");
const router = express.Router();

const {
  getContactSettings,
  updateContactSettings,
  createContactSettings,
} = require("../controllers/contactSettingsController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");

// Public - Website Contact Page
router.get("/", getContactSettings);

router.post("/", auth, adminAuth, createContactSettings);


// Admin - Update Contact Settings
router.put("/", auth, adminAuth, updateContactSettings);

module.exports = router;