const express = require("express");
const router = express.Router();

const {
  createAuction,
  getAllAuctions,
  getAuctionById,
  updateAuction,
  deleteAuction,
} = require("../controllers/auctionController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");

router.post("/", auth, adminAuth, createAuction);

router.get("/", getAllAuctions);

router.get("/:id", getAuctionById);

router.put("/:id", auth, adminAuth, updateAuction);

router.delete("/:id", auth, adminAuth, deleteAuction);

module.exports = router;