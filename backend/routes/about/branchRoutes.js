const express = require("express");
const router = express.Router();

const {
  createBranch,
  getBranches,
  getBranch,
  updateBranch,
  deleteBranch,
} = require("../../controllers/about/branchController");

const auth = require("../../middleware/auth");
const adminAuth = require("../../middleware/adminAuth");

// Public Route
router.get("/", getBranches);

// Protected Admin Routes
router.post("/", auth, adminAuth, createBranch);
router.get("/:id", auth, adminAuth, getBranch);
router.put("/:id", auth, adminAuth, updateBranch);
router.delete("/:id", auth, adminAuth, deleteBranch);

module.exports = router;