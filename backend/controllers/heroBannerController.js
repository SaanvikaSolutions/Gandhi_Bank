const saveRecordOrder = require("./saveRecordOrder");
const { recordAdminActivity } = require("../utils/adminActivity");
const HeroBanner = require("../models/HeroBanner");
const cloudinary = require("../config/cloudinary");

// Helper to upload a buffer stream to Cloudinary
const uploadToCloudinary = (fileBuffer, folder = "gandhi_bank_hero") => {
  return new Promise((resolve, reject) => {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
      return reject(new Error("Cloudinary credentials are not configured in .env file."));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

const parseField = (field) => {
  if (typeof field === "string") {
    try {
      return JSON.parse(field);
    } catch (e) {
      return field;
    }
  }
  return field;
};

// Create Hero Banner Slide
exports.createHeroBanner = async (req, res) => {
  try {
    const {
      badge,
      title,
      subtitle,
      overlayColor,
      overlayOpacity,
      textAlignment,
      buttons,
      displayOrder,
      autoSlideEnabled,
      autoSlideDuration,
      isActive,
    } = req.body;

    if (!title || !subtitle) {
      return res.status(400).json({
        success: false,
        message: "Title and subtitle are required.",
      });
    }

    // Check if desktopImage file exists in request
    let desktopImageUrl = "";
    let mobileImageUrl = "";

    if (req.files) {
      if (req.files.desktopImage && req.files.desktopImage[0]) {
        try {
          desktopImageUrl = await uploadToCloudinary(req.files.desktopImage[0].buffer);
        } catch (uploadError) {
          return res.status(400).json({
            success: false,
            message: `Desktop image upload failed: ${uploadError.message}`,
          });
        }
      }
      if (req.files.mobileImage && req.files.mobileImage[0]) {
        try {
          mobileImageUrl = await uploadToCloudinary(req.files.mobileImage[0].buffer);
        } catch (uploadError) {
          return res.status(400).json({
            success: false,
            message: `Mobile image upload failed: ${uploadError.message}`,
          });
        }
      }
    }

    if (!desktopImageUrl) {
      return res.status(400).json({
        success: false,
        message: "Desktop hero image is required.",
      });
    }

    const parsedButtons = parseField(buttons) || [];

    const banner = await HeroBanner.create({
      badge,
      title,
      subtitle,
      desktopImage: desktopImageUrl,
      mobileImage: mobileImageUrl || undefined,
      overlayColor: overlayColor || "Blue",
      overlayOpacity: overlayOpacity !== undefined ? Number(overlayOpacity) : 40,
      textAlignment: textAlignment || "Left",
      buttons: parsedButtons,
      displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
      autoSlideEnabled: autoSlideEnabled !== undefined ? autoSlideEnabled === "true" || autoSlideEnabled === true : true,
      autoSlideDuration: autoSlideDuration !== undefined ? Number(autoSlideDuration) : 6000,
      isActive: isActive !== undefined ? isActive === "true" || isActive === true : true,
    });

    await recordAdminActivity(req, "Hero Banners", `Created ${banner.title}`, "/admin/hero-banners");
    res.status(201).json({
      success: true,
      message: "Hero slide created successfully",
      data: banner,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Hero Banners
exports.getHeroBanners = async (req, res) => {
  try {
    const { all } = req.query;
    const filter = all === "true" ? {} : { isActive: true };

    const banners = await HeroBanner.find(filter).sort({ displayOrder: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      data: banners,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Hero Banner Slide by ID
exports.getHeroBannerById = async (req, res) => {
  try {
    const banner = await HeroBanner.findById(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Hero slide not found",
      });
    }

    res.status(200).json({
      success: true,
      data: banner,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Hero Banner Slide
exports.updateHeroBanner = async (req, res) => {
  try {
    const {
      badge,
      title,
      subtitle,
      overlayColor,
      overlayOpacity,
      textAlignment,
      buttons,
      displayOrder,
      autoSlideEnabled,
      autoSlideDuration,
      isActive,
    } = req.body;

    const banner = await HeroBanner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Hero slide not found",
      });
    }

    let desktopImageUrl = banner.desktopImage;
    let mobileImageUrl = req.body.removeMobileImage === "true" ? undefined : banner.mobileImage;

    if (req.files) {
      if (req.files.desktopImage && req.files.desktopImage[0]) {
        try {
          desktopImageUrl = await uploadToCloudinary(req.files.desktopImage[0].buffer);
        } catch (uploadError) {
          return res.status(400).json({
            success: false,
            message: `Desktop image upload failed: ${uploadError.message}`,
          });
        }
      }
      if (req.files.mobileImage && req.files.mobileImage[0]) {
        try {
          mobileImageUrl = await uploadToCloudinary(req.files.mobileImage[0].buffer);
        } catch (uploadError) {
          return res.status(400).json({
            success: false,
            message: `Mobile image upload failed: ${uploadError.message}`,
          });
        }
      }
    }

    const parsedButtons = parseField(buttons);

    if (badge !== undefined) banner.badge = badge;
    if (title !== undefined) banner.title = title;
    if (subtitle !== undefined) banner.subtitle = subtitle;
    banner.desktopImage = desktopImageUrl;
    banner.mobileImage = mobileImageUrl;
    if (overlayColor !== undefined) banner.overlayColor = overlayColor;
    if (overlayOpacity !== undefined) banner.overlayOpacity = Number(overlayOpacity);
    if (textAlignment !== undefined) banner.textAlignment = textAlignment;
    if (parsedButtons !== undefined) banner.buttons = parsedButtons;
    if (displayOrder !== undefined) banner.displayOrder = Number(displayOrder);
    if (autoSlideEnabled !== undefined) {
      banner.autoSlideEnabled = autoSlideEnabled === "true" || autoSlideEnabled === true;
    }
    if (autoSlideDuration !== undefined) banner.autoSlideDuration = Number(autoSlideDuration);
    const wasActive = banner.isActive;
    if (isActive !== undefined) {
      banner.isActive = isActive === "true" || isActive === true;
    }

    await banner.save();
    const operation = banner.isActive === wasActive ? "Updated" : banner.isActive ? "Visible" : "Hidden";
    await recordAdminActivity(req, "Hero Banners", `${operation} ${banner.title}`, "/admin/hero-banners");

    res.status(200).json({
      success: true,
      message: "Hero slide updated successfully",
      data: banner,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Hero Banner Slide
exports.deleteHeroBanner = async (req, res) => {
  try {
    const banner = await HeroBanner.findByIdAndDelete(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Hero slide not found",
      });
    }

    await recordAdminActivity(req, "Hero Banners", `Deleted ${banner.title}`, "/admin/hero-banners");
    res.status(200).json({
      success: true,
      message: "Hero slide deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Reorder Banners (Bulk Update)
exports.reorderBanners = async (req, res) => {
  if (req.body && Object.hasOwn(req.body, "expected")) {
    return saveRecordOrder(HeroBanner, {
      records: req.body.expected, field: "displayOrder", tieOrder: -1, label: "banners",
      onSaved: () => recordAdminActivity(req, "Hero Banners", "Reordered hero banners", "/admin/hero-banners"),
    }, res);
  }
  try {
    const { list } = req.body; // array of { _id, displayOrder }

    if (!list || !Array.isArray(list)) {
      return res.status(400).json({
        success: false,
        message: "A list array of { _id, displayOrder } items is required.",
      });
    }

    // Perform bulk writes or updates in parallel loop
    const promises = list.map((item) =>
      HeroBanner.findByIdAndUpdate(item._id, { displayOrder: Number(item.displayOrder) })
    );
    await Promise.all(promises);

    await recordAdminActivity(req, "Hero Banners", "Reordered hero banners", "/admin/hero-banners");
    res.status(200).json({
      success: true,
      message: "Hero slides order updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
