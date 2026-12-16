const Download = require("../models/Download");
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
      folder: "gandhi_bank_downloads"
    };

    if (ext === "pdf") {
      options.resource_type = "raw";
      options.public_id = `${cleanName}-${Date.now()}.pdf`;
    } else {
      // Other docs uploaded as 'raw' need explicit extension in public_id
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

exports.updateDownload = updateArchiveDocument(Download, ["title", "category"], uploadToCloudinary);

exports.createDownload = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No document file was selected.",
      });
    }

    let fileUrl = "";
    try {
      fileUrl = await uploadToCloudinary(req.file.buffer, req.file.originalname);
    } catch (uploadError) {
      return res.status(400).json({
        success: false,
        message: `Cloudinary document upload failed: ${uploadError.message}. Please configure credentials.`,
      });
    }

    const fileSizeKB = (req.file.size / 1024).toFixed(2);
    const sizeDisplay = parseFloat(fileSizeKB) > 1024
      ? (parseFloat(fileSizeKB) / 1024).toFixed(2) + " MB"
      : fileSizeKB + " KB";

    const download = await Download.create({
      title: req.body.title,
      category: req.body.category,
      fileName: req.file.originalname,
      fileUrl: fileUrl,
      fileSize: sizeDisplay,
    });

    res.status(201).json({
      success: true,
      data: download,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getDownloads =
  async (req, res) => {
    const downloads =
      await Download.find().sort({
        createdAt: -1,
      });

    res.json({
      success: true,
      data: downloads,
    });
  };



exports.deleteDownload = async (
  req,
  res
) => {
  try {
    const download =
      await Download.findById(
        req.params.id
      );

    if (!download) {
      return res.status(404).json({
        success: false,
        message:
          "Document not found",
      });
    }

    await Download.findByIdAndDelete(
      req.params.id
    );

    res.status(200).json({
      success: true,
      message:
        "Document deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error.message,
    });
  }
};
