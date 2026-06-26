const express = require("express");
const router = express.Router();

const {
  createServicePage,
  getServicePages,
  getServicePageById,
  getPublicServicePage,
  updateServicePage,
  deleteServicePage,
} = require("../controllers/servicePageController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");
const imageUpload = require("../middleware/imageUpload");

// Public routes
router.get("/", getServicePages);
router.get("/public/:categorySlug/:serviceSlug", getPublicServicePage);

// Admin routes
router.get("/:id", auth, adminAuth, getServicePageById);
router.post("/", auth, adminAuth, imageUpload.single("image"), createServicePage);
router.put("/:id", auth, adminAuth, imageUpload.single("image"), updateServicePage);
router.delete("/:id", auth, adminAuth, deleteServicePage);

module.exports = router;
