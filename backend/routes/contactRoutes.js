const express = require("express");
const router = express.Router();

const {
  createContact,
  getContacts,
  deleteContact,
  updateStatus,
  updateNote,
} = require("../controllers/contactController");

const auth = require("../middleware/auth");
const adminAuth = require("../middleware/adminAuth");


router.post("/", createContact);

router.get("/", auth, adminAuth, getContacts);

router.delete("/:id", auth, adminAuth, deleteContact);

router.put("/:id/status", auth, adminAuth, updateStatus);
router.put("/:id/note", auth, adminAuth, updateNote);

module.exports = router;
