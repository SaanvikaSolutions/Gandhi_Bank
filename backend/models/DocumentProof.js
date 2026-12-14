const mongoose = require("mongoose");

const categories = [
  "annual-reports", "auditors-reports", "download-forms", "auction-notices",
  "chairman-reports", "loan-documents", "financial-statements",
  "interest-rates",
];

const schema = new mongoose.Schema({
  documentId: { type: mongoose.Schema.Types.ObjectId, required: true },
  version: { type: Number, required: true, min: 1 },
  category: { type: String, required: true, enum: categories },
  subjectId: mongoose.Schema.Types.ObjectId,
  title: { type: String, required: true, maxlength: 160 },
  issueDate: { type: String, required: true },
  fileUrl: { type: String, required: true },
  fingerprint: { type: String, required: true },
  status: { type: String, enum: ["draft", "pending", "confirmed", "failed"], default: "draft" },
  transactionHash: String,
  chainId: Number,
  publisher: String,
  blockNumber: Number,
  submittedAt: Date,
  registeredAt: Date,
}, { timestamps: true });

schema.index({ documentId: 1, version: 1 }, { unique: true });
schema.index({ category: 1, status: 1, subjectId: 1 });

module.exports = mongoose.model("DocumentProof", schema);
module.exports.categories = categories;
