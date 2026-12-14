const Application = require("../models/Application");
const path = require("node:path");
const { isObjectIdOrHexString } = require("mongoose");
const { adminName, recordAdminActivity } = require("../utils/adminActivity");

exports.getCareerApplicationCounts = async (req, res, next) => {
  try {
    const counts = await Application.aggregate([
      { $group: { _id: "$careerId", count: { $sum: 1 } } },
      { $project: { _id: 0, careerId: "$_id", count: 1 } },
    ]);
    res.set("Cache-Control", "private, no-store");
    res.json({ data: counts });
  } catch (error) {
    next(error);
  }
};

exports.getAttachment = async (req, res, next) => {
  const { id, attachment } = req.params;
  if (!isObjectIdOrHexString(id) || !/^(resume|\d{1,2})$/.test(attachment)) {
    return res.status(404).json({ message: "Attachment not found" });
  }
  const application = await Application.findById(id).select("resume documents").lean();
  const file = attachment === "resume" ? application?.resume : application?.documents?.[Number(attachment)];
  if (!file || file !== path.basename(file) || file.includes("\\") || file === "." || file === "..") {
    return res.status(404).json({ message: "Attachment not found" });
  }
  res.set({ "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" });
  res.download(file, { root: path.join(__dirname, "../uploads/applications") }, error => {
    if (!error) return;
    if (error.code === "ENOENT" && !res.headersSent) return res.status(404).json({ message: "Attachment not found" });
    next(error);
  });
};


// Create Application
exports.createApplication = async (
  req,
  res
) => {
  try {
    const resume =
      req.files?.resume?.[0]?.filename || "";

    const documents =
      req.files?.documents?.map(
        (file) => file.filename
      ) || [];

    const application =
      await Application.create({
        careerId: req.body.careerId,
        fullName: req.body.fullName,
        email: req.body.email,
        phone: req.body.phone,
        resume,
        documents,
      });

    res.status(201).json({
      success: true,
      message:
        "Application submitted successfully",
      data: application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get All Applications
exports.getApplications = async (
  req,
  res
) => {
  try {
    const applications =
      await Application.find()
        .populate("careerId")
        .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get Single Application
exports.getApplication = async (
  req,
  res
) => {
  try {
    const application =
      await Application.findById(
        req.params.id
      ).populate("careerId");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Update Status
exports.updateApplicationStatus =
  async (req, res) => {
    try {
      const { status } = req.body ?? {};
      if (!Application.statuses.includes(status)) return res.status(400).json({ message: "Choose a valid hiring stage." });
      if (!isObjectIdOrHexString(req.params.id)) return res.status(404).json({ message: "Application not found" });
      const current = await Application.findById(req.params.id);
      if (!current) return res.status(404).json({ message: "Application not found" });
      const from = current.status;
      if (from === status) return res.json({ success: true, data: current });
      if (from === "Rejected") return res.status(409).json({ message: "Rejected applications cannot change hiring stage." });

      const application = await Application.findOneAndUpdate({ _id: current._id, status: from }, {
        $set: { status },
        $push: { stageHistory: { from, to: status, actor: adminName(req), at: new Date() } },
      }, { new: true, runValidators: true });
      if (!application) return res.status(409).json({ message: "This application changed while you were editing it. Refresh and try again." });
      await recordAdminActivity(req, "Applicants", `Changed hiring stage from ${from} to ${status}`, `/admin/applicants?id=${application._id}`);

      res.status(200).json({
        success: true,
        message:
          "Status updated successfully",
        data: application,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };


// Delete Application
exports.deleteApplication =
  async (req, res) => {
    try {
      const application =
        await Application.findByIdAndDelete(
          req.params.id
        );

      if (!application) {
        return res.status(404).json({
          success: false,
          message:
            "Application not found",
        });
      }

      res.status(200).json({
        success: true,
        message:
          "Application deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };
