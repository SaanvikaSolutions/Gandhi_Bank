const AuditorsReport = require("../models/AuditorsReport");
const cloudinary = require("../config/cloudinary");
const updateArchiveDocument = require("../utils/updateArchiveDocument");

// Helper to upload a buffer stream to Cloudinary
const uploadToCloudinary = (fileBuffer, originalName) => {
  return new Promise((resolve, reject) => {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
      return reject(new Error("Cloudinary credentials are not configured in .env file."));
    }

    const ext = originalName.split('.').pop().toLowerCase();
    const cleanName = originalName.split('.').slice(0, -1).join('.').replace(/\s+/g, '_');

    let options = {
      folder: "gandhi_bank_auditors_reports"
    };

    if (ext === "pdf") {
      options.resource_type = "raw";
      options.public_id = `${cleanName}-${Date.now()}.pdf`;
    } else {
      options.resource_type = "raw";
      options.public_id = `${cleanName}-${Date.now()}.${ext}`;
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

exports.updateReport = updateArchiveDocument(AuditorsReport, ["year", "title", "published"], uploadToCloudinary);

exports.createReport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No document file was selected.",
      });
    }

    const { year, title, published } = req.body;
    if (!year || !title || !published) {
      return res.status(400).json({
        success: false,
        message: "All fields (year, title, published) are required.",
      });
    }

    let fileUrl = "";
    try {
      fileUrl = await uploadToCloudinary(req.file.buffer, req.file.originalname);
    } catch (uploadError) {
      return res.status(400).json({
        success: false,
        message: `Cloudinary document upload failed: ${uploadError.message}.`,
      });
    }

    const fileSizeKB = (req.file.size / 1024).toFixed(2);
    const sizeDisplay = parseFloat(fileSizeKB) > 1024
      ? (parseFloat(fileSizeKB) / 1024).toFixed(2) + " MB"
      : fileSizeKB + " KB";

    const report = await AuditorsReport.create({
      year,
      title,
      published,
      fileName: req.file.originalname,
      fileUrl,
      fileSize: sizeDisplay,
    });

    res.status(201).json({
      success: true,
      data: report,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getReports = async (req, res) => {
  try {
    const reports = await AuditorsReport.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      data: reports,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    const report = await AuditorsReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    await AuditorsReport.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Report deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
