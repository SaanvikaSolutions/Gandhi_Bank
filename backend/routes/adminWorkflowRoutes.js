const { Router } = require("express");
const adminAuth = require("../middleware/adminAuth");
const AdminActivity = require("../models/AdminActivity");
const Application = require("../models/Application");
const Contact = require("../models/Contact");
const DocumentProof = require("../models/DocumentProof");

const router = Router();
const oldestFirst = ({ date }) => date ? new Date(date).getTime() : Infinity;

router.get("/recent-changes", adminAuth, async (_req, res) => {
  const data = await AdminActivity.find().select("area action actor path createdAt").sort({ createdAt: -1, _id: -1 }).limit(50).lean();
  res.set("Cache-Control", "private, no-store").json({ data });
});

router.get("/work-items", adminAuth, async (_req, res) => {
  const limit = 6;
  const [enquiries, applicants, proofs] = await Promise.all([
    Contact.find({ status: "Pending" }).select("subject name createdAt").sort({ createdAt: 1, _id: 1 }).limit(limit).lean(),
    Application.find({ status: "Applied" }).select("fullName createdAt").sort({ createdAt: 1, _id: 1 }).limit(limit).lean(),
    DocumentProof.aggregate([
      { $match: { status: "pending" } },
      { $project: { title: 1, category: 1, date: { $ifNull: ["$submittedAt", "$updatedAt"] } } },
      { $sort: { date: 1, _id: 1 } },
      { $limit: limit },
    ]),
  ]);
  const data = [
    ...enquiries.map(({ _id, subject, name, createdAt }) => ({ kind: "enquiry", title: subject, detail: name, date: createdAt, path: `/admin/contacts?id=${_id}` })),
    ...applicants.map(({ _id, fullName, createdAt }) => ({ kind: "application", title: fullName, date: createdAt, path: `/admin/applicants?id=${_id}` })),
    ...proofs.map(({ _id, title, date, category }) => ({ kind: "proof", title, date, category, path: `/admin/document-verification?section=${category}&version=${_id}` })),
  ].sort((left, right) => oldestFirst(left) - oldestFirst(right)).slice(0, limit);
  res.set("Cache-Control", "private, no-store").json({ data });
});

module.exports = router;
