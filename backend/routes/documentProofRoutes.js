const { createHash } = require("node:crypto");
const { Router } = require("express");
const { Types, isObjectIdOrHexString } = require("mongoose");
const adminAuth = require("../middleware/adminAuth");
const upload = require("../middleware/documentUpload");
const cloudinary = require("../config/cloudinary");
const { ledgerConfig, proofData, inspectProof, explorerLink, hashPattern, checkNetwork } = require("../config/documentLedger");
const DocumentProof = require("../models/DocumentProof");
const Auction = require("../models/Auction");
const Loan = require("../models/Loan");
const { recordAdminActivity } = require("../utils/adminActivity");

const router = Router();
const { categories } = DocumentProof;
const subjects = {
  "auction-notices": { model: Auction, label: "property" },
  "loan-documents": { model: Loan, label: "title" },
};

function error(res, status, message) {
  return res.status(status).json({ success: false, message });
}

function present(document) {
  const { _id, documentId, version, category, subjectId, title, issueDate,
    fileUrl, fingerprint, status, transactionHash, chainId, publisher, blockNumber, registeredAt } = document;
  return { _id, documentId, version, category, subjectId, title, issueDate,
    fileUrl, fingerprint, status, transactionHash, chainId, publisher, blockNumber, registeredAt,
    explorerUrl: explorerLink(document) };
}

function uploadPdf(file, id) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      resource_type: "raw", public_id: `gandhi_bank_public_documents/${id}.pdf`, overwrite: false,
    }, (err, result) => {
      if (err || !result?.secure_url?.startsWith("https://")) return reject(new Error("PDF storage is unavailable"));
      resolve(result.secure_url);
    });
    stream.end(file);
  });
}

function pdfUpload(req, res, next) {
  upload.single("file")(req, res, err => {
    if (err) return error(res, 400, "Choose a PDF no larger than 10 MB.");
    next();
  });
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

router.get("/", async (req, res) => {
  const { category, subjectId } = req.query;
  if (!categories.includes(category) || (subjectId !== undefined && !isObjectIdOrHexString(subjectId))) {
    return error(res, 400, "Choose a valid document section and listing.");
  }
  const filter = { category, status: "confirmed" };
  if (subjectId) filter.subjectId = subjectId;
  const documents = await DocumentProof.find(filter).sort({ issueDate: -1, version: -1 }).lean();
  res.json({ data: documents.map(present) });
});

router.get("/admin", adminAuth, async (req, res) => {
  const { category } = req.query;
  if (category !== undefined && !categories.includes(category)) return error(res, 400, "Choose a valid document section.");
  const config = ledgerConfig();
  const subject = subjects[category];
  const [documents, listings] = await Promise.all([
    DocumentProof.find({ category: category ?? { $in: categories } }).sort({ createdAt: -1 }).lean(),
    subject ? subject.model.find().select(subject.label).sort(subject.label).lean() : [],
  ]);
  res.json({
    data: documents.map(present),
    listings: listings.map(listing => ({ id: listing._id, label: listing[subject.label] })),
    network: config ? { chainId: config.chainId, publisher: config.publisher } : null,
  });
});

router.get("/admin/summary", adminAuth, async (req, res) => {
  const groups = await DocumentProof.aggregate([
    { $match: { status: "pending", category: { $in: categories } } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  res.json({ data: groups.map(({ _id, count }) => ({ category: _id, count })) });
});

router.post("/admin", adminAuth, pdfUpload, async (req, res) => {
  const { category, subjectId, issueDate, previousId, publicFile } = req.body;
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  if (!categories.includes(category) || !title || title.length > 160 || !validDate(issueDate)) {
    return error(res, 400, "Enter a section, title of up to 160 characters, and valid issue date.");
  }
  if (publicFile !== "true") return error(res, 400, "Confirm that this document is approved for public distribution.");
  if (!req.file || !/\.pdf$/i.test(req.file.originalname) || req.file.buffer.subarray(0, 5).toString() !== "%PDF-") {
    return error(res, 400, "Choose a valid PDF file.");
  }
  const subject = subjects[category];
  if (subject && (!isObjectIdOrHexString(subjectId) || !await subject.model.exists({ _id: subjectId }))) {
    return error(res, 400, "Select an existing auction or loan product.");
  }
  if (!subject && subjectId) return error(res, 400, "This section does not use a linked listing.");

  const id = new Types.ObjectId();
  let documentId = id;
  let version = 1;
  if (previousId) {
    if (!isObjectIdOrHexString(previousId)) return error(res, 400, "Select a valid previous version.");
    const previous = await DocumentProof.findOne({ _id: previousId, category, status: "confirmed" }).lean();
    if (!previous || (previous.subjectId?.toString() || "") !== (subjectId || "")) {
      return error(res, 400, "Select a confirmed version from the same section and listing.");
    }
    const latest = await DocumentProof.findOne({ documentId: previous.documentId }).sort({ version: -1 }).lean();
    if (!latest._id.equals(previous._id)) {
      return error(res, 409, "This document already has a newer version. Continue from that version.");
    }
    documentId = previous.documentId;
    version = previous.version + 1;
  }

  await DocumentProof.init();
  let document;
  try {
    document = await DocumentProof.create({
      _id: id, category, documentId, version, title, issueDate,
      subjectId: subjectId || undefined,
      fingerprint: createHash("sha256").update(req.file.buffer).digest("hex"),
      fileUrl: await uploadPdf(req.file.buffer, id),
    });
  } catch (err) {
    await cloudinary.uploader.destroy(`gandhi_bank_public_documents/${id}.pdf`, { resource_type: "raw" }).catch(() => {});
    if (err.code === 11000) return error(res, 409, "Another admin already created this version. Refresh the list.");
    return error(res, 502, "The PDF could not be saved. Try again.");
  }
  await recordAdminActivity(req, "Document Verification", `Uploaded draft: ${document.title}`, `/admin/document-verification?section=${category}&version=${document._id}`);
  res.status(201).json({ data: present(document) });
});

router.param("id", async (req, res, next, id) => {
  if (!isObjectIdOrHexString(id)) return error(res, 404, "Document version not found.");
  next();
});

router.get("/admin/:id/transaction", adminAuth, async (req, res) => {
  const config = ledgerConfig();
  if (!config) return error(res, 503, "Document blockchain settings are incomplete.");
  const document = await DocumentProof.findById(req.params.id).lean();
  if (!document) return error(res, 404, "Document version not found.");
  if (!["draft", "failed"].includes(document.status)) return error(res, 409, "This version already has a transaction.");
  try {
    await checkNetwork(config);
  } catch {
    return error(res, 503, "The configured blockchain network could not be reached. Check the RPC settings before publishing.");
  }
  res.json({ chainId: config.chainId, publisher: config.publisher, input: proofData(document) });
});

router.get("/admin/:id/progress", adminAuth, async (req, res) => {
  res.set("Cache-Control", "no-store");
  const document = await DocumentProof.findById(req.params.id).lean();
  if (!document) return error(res, 404, "Document version not found.");
  if (document.status !== "pending") return res.json({ stage: document.status });
  const config = ledgerConfig();
  if (!config || config.chainId !== document.chainId || !document.publisher) {
    return error(res, 503, "The document's blockchain network is unavailable.");
  }
  try {
    const proof = await inspectProof(config, document, document.transactionHash, document.publisher);
    if (proof.status === "missing") return res.json({ stage: "submitted" });
    if (proof.status === "pending") return res.json({ stage: proof.phase });
    return res.json({ stage: proof.status === "confirmed" ? "ready" : "review" });
  } catch {
    return error(res, 503, "The blockchain service is unavailable. Try checking the transaction again.");
  }
});

async function updateProof(req, res, attach) {
  const config = ledgerConfig();
  const document = await DocumentProof.findById(req.params.id).lean();
  if (!document) return error(res, 404, "Document version not found.");
  if (document.status === "confirmed") return res.json({ data: present(document) });
  const hash = attach && typeof req.body.transactionHash === "string"
    ? req.body.transactionHash.trim().toLowerCase() : document.transactionHash;
  if (!hashPattern.test(hash || "")) return error(res, 400, "Enter a valid transaction hash.");
  const replacing = hash !== document.transactionHash;
  const publisher = replacing ? config?.publisher : document.publisher;
  const chainId = replacing ? config?.chainId : document.chainId;
  if (!config || config.chainId !== chainId || !publisher) return error(res, 503, "The document's blockchain network is unavailable.");

  let proof;
  try {
    if (replacing && document.status === "pending") {
      const prior = await inspectProof(config, document, document.transactionHash, document.publisher);
      if (!["missing", "failed", "mismatch"].includes(prior.status)) {
        return error(res, 409, "Check the existing transaction before linking a replacement.");
      }
    }
    proof = await inspectProof(config, document, hash, publisher);
  } catch {
    return error(res, 503, "The blockchain service is unavailable. Try checking the transaction again.");
  }
  if (proof.status === "mismatch") return error(res, 422, "This transaction does not match the document and its authorized publisher.");
  if (proof.status === "missing" && !attach) return error(res, 409, "The network has not found this transaction. Check again or link its replacement hash.");

  const updated = await DocumentProof.findOneAndUpdate({
    _id: document._id, status: document.status, transactionHash: document.transactionHash || null,
  }, { $set: {
    transactionHash: hash, publisher, chainId, status: proof.status === "missing" ? "pending" : proof.status,
    submittedAt: replacing ? new Date() : document.submittedAt ?? document.updatedAt,
    blockNumber: proof.blockNumber, registeredAt: proof.registeredAt,
  } }, { new: true });
  if (!updated) return error(res, 409, "The document changed during verification. Refresh and try again.");
  if (updated.status === "confirmed") await recordAdminActivity(req, "Document Verification", `Published ${updated.title}`,
    `/admin/document-verification?section=${updated.category}&version=${updated._id}`);
  res.json({ data: present(updated) });
}

router.put("/admin/:id/transaction", adminAuth, (req, res) => updateProof(req, res, true));
router.post("/admin/:id/refresh", adminAuth, (req, res) => updateProof(req, res, false));

router.get("/:id/verify", async (req, res) => {
  const document = await DocumentProof.findOne({ _id: req.params.id, status: "confirmed" }).lean();
  if (!document) return error(res, 404, "A confirmed proof is not available for this version.");
  const config = ledgerConfig();
  if (!config || config.chainId !== document.chainId) return error(res, 503, "The document's blockchain network is unavailable.");
  try {
    const proof = await inspectProof(config, document, document.transactionHash, document.publisher);
    if (proof.status !== "confirmed") return error(res, 409, "The blockchain record could not be confirmed.");
    res.json({ data: present(document) });
  } catch {
    return error(res, 503, "The blockchain service is unavailable. Try verifying again.");
  }
});

module.exports = router;
