const express = require(
  "express"
);

const router =
  express.Router();

const upload = require("../middleware/documentUpload");

const {
  createDownload,
  getDownloads,
  updateDownload,
  deleteDownload,
} = require("../controllers/downloadController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");

router.post(
  "/",
  auth,
  adminAuth,
  upload.single("file"),
  createDownload
);

router.get(
  "/",
  getDownloads
);

router.put("/:id", auth, adminAuth, upload.single("file"), updateDownload);

router.delete(
  "/:id",
  auth, adminAuth,
  deleteDownload
);

module.exports = router;
