const express = require("express");

const router = express.Router();

const {
  createCareer,
  getCareers,
  getCareer,
  updateCareer,
  deleteCareer,
} = require("../controllers/careerController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");


router.post("/", auth, adminAuth, createCareer);

router.get("/", getCareers);

router.get("/:id",auth, adminAuth, getCareer);

router.put("/:id", auth, adminAuth,updateCareer);

router.delete("/:id", auth, adminAuth, deleteCareer);

module.exports = router;