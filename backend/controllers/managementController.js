const Management = require("../models/Management");
const cloudinary = require("../config/cloudinary");

// Helper to upload a buffer stream to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    // If Cloudinary is not configured, reject early to avoid hanging
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
      return reject(new Error("Cloudinary credentials are not configured in .env file."));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: "gandhi_bank_management" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

// Create Management Member
exports.createMember = async (req, res) => {
  try {
    const { name, position, experience } = req.body;
    let imgUrl = "";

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

    const member = await Management.create({
      name,
      position,
      experience,
      img: imgUrl,
    });

    res.status(201).json({
      success: true,
      message: "Management member added successfully",
      data: member,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Management Members
exports.getMembers = async (req, res) => {
  try {
    const members = await Management.find().sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      data: members,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Management Member
exports.getMember = async (req, res) => {
  try {
    const member = await Management.findById(req.params.id);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Management member not found",
      });
    }

    res.status(200).json({
      success: true,
      data: member,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Management Member
exports.updateMember = async (req, res) => {
  try {
    const { name, position, experience } = req.body;
    const member = await Management.findById(req.params.id);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Management member not found",
      });
    }

    let imgUrl = member.img; // Keep existing image by default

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

    member.name = name || member.name;
    member.position = position || member.position;
    member.experience = experience || member.experience;
    member.img = imgUrl;

    await member.save();

    res.status(200).json({
      success: true,
      message: "Management member updated successfully",
      data: member,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Management Member
exports.deleteMember = async (req, res) => {
  try {
    const member = await Management.findById(req.params.id);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Management member not found",
      });
    }

    // Optional: We can delete the image from Cloudinary here as well if needed.

    await Management.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Management member deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
