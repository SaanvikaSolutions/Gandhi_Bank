const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  area: { type: String, required: true },
  action: { type: String, required: true },
  actor: { type: String, required: true },
  path: String,
}, { timestamps: { createdAt: true, updatedAt: false } });

schema.index({ createdAt: -1, _id: -1 });

module.exports = mongoose.model("AdminActivity", schema);
