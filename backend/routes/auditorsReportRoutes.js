const express = require("express");
const router = express.Router();
const upload = require("../middleware/documentUpload");
const {
  createReport,
  getReports,
  updateReport,
  deleteReport,
} = require("../controllers/auditorsReportController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");

// Public route to fetch all reports
router.get("/", getReports);

// Admin-only routes to add and delete reports
router.post("/", auth, adminAuth, upload.single("file"), createReport);
router.put("/:id", auth, adminAuth, upload.single("file"), updateReport);
router.delete("/:id", auth, adminAuth, deleteReport);

module.exports = router;
