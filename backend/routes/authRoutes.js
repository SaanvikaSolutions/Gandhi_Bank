const express = require("express");
const router = express.Router();
const adminAuth = require("../middleware/adminAuth");

const {
  login, getProfile, updateProfile, changePassword,
} = require("../controllers/authController");

router.post("/login", login);
router.get("/me", adminAuth, getProfile);
router.patch("/me", adminAuth, updateProfile);
router.patch("/password", adminAuth, changePassword);

module.exports = router;
