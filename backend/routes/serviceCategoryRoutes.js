const express = require("express");
const router = express.Router();

const {
  createCategory,
  getCategories,
  getCategory,
  updateCategory,
  deleteCategory,
  getCategoryTree,
  reorderCategories,
} = require("../controllers/serviceCategoryController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");

// Public routes
router.get("/tree", getCategoryTree);
router.get("/", getCategories);

// Admin routes
router.get("/:id", auth, adminAuth, getCategory);
router.post("/", auth, adminAuth, createCategory);
router.patch("/order", auth, adminAuth, reorderCategories);
router.put("/:id", auth, adminAuth, updateCategory);
router.delete("/:id", auth, adminAuth, deleteCategory);

module.exports = router;
