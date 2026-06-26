const express = require("express");
const router = express.Router();

const {
  createHeroBanner,
  getHeroBanners,
  getHeroBannerById,
  updateHeroBanner,
  deleteHeroBanner,
  reorderBanners,
} = require("../controllers/heroBannerController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");
const imageUpload = require("../middleware/imageUpload");

const bannerUpload = imageUpload.fields([
  { name: "desktopImage", maxCount: 1 },
  { name: "mobileImage", maxCount: 1 },
]);

// Public routes
router.get("/", getHeroBanners);

// Admin routes
router.get("/:id", auth, adminAuth, getHeroBannerById);
router.post("/", auth, adminAuth, bannerUpload, createHeroBanner);
router.put("/:id", auth, adminAuth, bannerUpload, updateHeroBanner);
router.delete("/:id", auth, adminAuth, deleteHeroBanner);
router.patch("/reorder", auth, adminAuth, reorderBanners);

module.exports = router;
