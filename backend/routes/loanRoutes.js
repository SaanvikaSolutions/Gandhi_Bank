const express = require("express");
const router = express.Router();

const {
  createLoan,
  getLoans,
  getLoanById,
  getPublicLoan,
  updateLoan,
  deleteLoan,
} = require("../controllers/loanController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");
const imageUpload = require("../middleware/imageUpload");

// Public routes
router.get("/", getLoans);
router.get("/public/:categorySlug/:loanSlug", getPublicLoan);

// Admin routes
router.get("/:id", auth, adminAuth, getLoanById);
router.post("/", auth, adminAuth, imageUpload.single("image"), createLoan);
router.put("/:id", auth, adminAuth, imageUpload.single("image"), updateLoan);
router.delete("/:id", auth, adminAuth, deleteLoan);

module.exports = router;
