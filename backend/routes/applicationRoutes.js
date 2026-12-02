const express = require("express");
const router = express.Router();

const upload = require(
  "../middleware/applicationUpload"
);

const {
  createApplication,
  getApplications,
  getCareerApplicationCounts,
  getApplication,
  getAttachment,
  updateApplicationStatus,
  deleteApplication,
} = require(
  "../controllers/applicationController"
);

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");

router.post(
  "/",
  upload.fields([
    {
      name: "resume",
      maxCount: 1,
    },
    {
      name: "documents",
      maxCount: 5,
    },
  ]),
  createApplication
);

router.get("/", auth, adminAuth,  getApplications);
router.get("/career-counts", auth, adminAuth, getCareerApplicationCounts);

router.get("/:id/attachments/:attachment", adminAuth, getAttachment);
router.get("/:id", auth, adminAuth, getApplication);

router.put(
  "/:id/status", auth, adminAuth,
  updateApplicationStatus
);

router.delete(
  "/:id", auth, adminAuth,
  deleteApplication
);

module.exports = router;
