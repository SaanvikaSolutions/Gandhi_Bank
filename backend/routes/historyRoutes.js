const express = require("express");

const router = express.Router();

const {
  createHistory,
  getHistories,
  getHistory,
  updateHistory,
  deleteHistory,
} = require("../controllers/historyController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");

router.post("/", auth, adminAuth, createHistory);

router.get("/", getHistories);

router.get("/:id", auth, adminAuth, getHistory);

router.put("/:id", auth, adminAuth, updateHistory);

router.delete("/:id", auth, adminAuth, deleteHistory);

module.exports = router;
