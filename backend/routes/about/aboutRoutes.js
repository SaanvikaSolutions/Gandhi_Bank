// routes/about/aboutRoutes.js
const express = require("express");
const router = express.Router();

const branchRoutes = require("./branchRoutes");

// This adds the "/branches" part to the URL
router.use("/branches", branchRoutes);


module.exports = router;