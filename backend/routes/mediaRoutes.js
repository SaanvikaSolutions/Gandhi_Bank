const express = require("express");
const router = express.Router();

const {
  createMedia,
  getMediaList,
  getMediaItem,
  updateMediaItem,
  deleteMediaItem,
} = require("../controllers/mediaController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");
const imageUpload = require("../middleware/imageUpload");

router.post("/", auth, adminAuth, imageUpload.single("image"), createMedia);

router.get("/", getMediaList);

router.get("/:id", auth, adminAuth, getMediaItem);

router.put("/:id", auth, adminAuth, imageUpload.single("image"), updateMediaItem);

router.delete("/:id", auth, adminAuth, deleteMediaItem);

module.exports = router;
