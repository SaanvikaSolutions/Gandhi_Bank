const Media = require("../models/Media");
const cloudinary = require("../config/cloudinary");

// Helper to upload a buffer stream to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
      return reject(new Error("Cloudinary credentials are not configured in .env file."));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: "gandhi_bank_media" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

// Create Media Item
exports.createMedia = async (req, res) => {
  try {
    const { type, title, description, videoUrl } = req.body;
    let imageUrl = "";

    if (!type) {
      return res.status(400).json({
        success: false,
        message: "Media type is required.",
      });
    }

    if (req.file) {
      try {
        imageUrl = await uploadToCloudinary(req.file.buffer);
      } catch (uploadError) {
        return res.status(400).json({
          success: false,
          message: `Image upload failed: ${uploadError.message}. Please configure Cloudinary credentials.`,
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: "An image file (photo, banner, or video thumbnail) is required.",
      });
    }

    const media = await Media.create({
      type,
      title,
      description,
      videoUrl,
      imageUrl,
    });

    res.status(201).json({
      success: true,
      message: "Media item added successfully",
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Media Items (filtered by type optional)
exports.getMediaList = async (req, res) => {
  try {
    const { type } = req.query;
    const filter = type ? { type } : {};
    
    // Sort descending by creation date (newest first)
    const media = await Media.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Media Item
exports.getMediaItem = async (req, res) => {
  try {
    const media = await Media.findById(req.params.id);

    if (!media) {
      return res.status(404).json({
        success: false,
        message: "Media item not found",
      });
    }

    res.status(200).json({
      success: true,
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Media Item
exports.updateMediaItem = async (req, res) => {
  try {
    const { type, title, description, videoUrl } = req.body;
    const media = await Media.findById(req.params.id);

    if (!media) {
      return res.status(404).json({
        success: false,
        message: "Media item not found",
      });
    }

    let imgUrl = media.imageUrl; // Keep existing image by default

    if (req.file) {
      try {
        imgUrl = await uploadToCloudinary(req.file.buffer);
      } catch (uploadError) {
        return res.status(400).json({
          success: false,
          message: `Image upload failed: ${uploadError.message}. Please configure Cloudinary credentials.`,
        });
      }
    }

    media.type = type || media.type;
    media.title = title !== undefined ? title : media.title;
    media.description = description !== undefined ? description : media.description;
    media.videoUrl = videoUrl !== undefined ? videoUrl : media.videoUrl;
    media.imageUrl = imgUrl;

    await media.save();

    res.status(200).json({
      success: true,
      message: "Media item updated successfully",
      data: media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Media Item
exports.deleteMediaItem = async (req, res) => {
  try {
    const media = await Media.findById(req.params.id);

    if (!media) {
      return res.status(404).json({
        success: false,
        message: "Media item not found",
      });
    }

    await Media.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Media item deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
