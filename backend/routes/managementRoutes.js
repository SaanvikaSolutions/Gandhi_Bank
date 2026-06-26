const express = require("express");
const router = express.Router();

const {
  createMember,
  getMembers,
  getMember,
  updateMember,
  deleteMember,
} = require("../controllers/managementController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");
const imageUpload = require("../middleware/imageUpload");

router.post("/", auth, adminAuth, imageUpload.single("image"), createMember);

router.get("/", getMembers);

router.get("/:id", auth, adminAuth, getMember);

router.put("/:id", auth, adminAuth, imageUpload.single("image"), updateMember);

router.delete("/:id", auth, adminAuth, deleteMember);

module.exports = router;
