const ServicePage = require("../models/ServicePage");
const { recordAdminActivity } = require("../utils/adminActivity");
const ServiceCategory = require("../models/ServiceCategory");
const cloudinary = require("../config/cloudinary");

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
};

// Helper to upload a buffer stream to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
      return reject(new Error("Cloudinary credentials are not configured in .env file."));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: "gandhi_bank_services" },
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

// Create Service Page
exports.createServicePage = async (req, res) => {
  try {
    const {
      categoryId,
      title,
      hero,
      description,
      features,
      requirements,
      faqs,
      cta,
      seo,
      isActive,
    } = req.body;

    if (!categoryId || !title || !description) {
      return res.status(400).json({
        success: false,
        message: "categoryId, title, and description are required.",
      });
    }

    const category = await ServiceCategory.findById(categoryId);
    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Invalid categoryId. Category not found.",
      });
    }

    const slug = slugify(title);

    const existing = await ServicePage.findOne({ slug });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `A service page with title/slug "${title}" already exists.`,
      });
    }

    let imageUrl = "";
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
        message: "Hero image file is required.",
      });
    }

    const parsedHero = parseField(hero) || {};
    const parsedFeatures = parseField(features) || [];
    const parsedRequirements = parseField(requirements) || [];
    const parsedFaqs = parseField(faqs) || [];
    const parsedCta = parseField(cta) || {};
    const parsedSeo = parseField(seo) || {};

    parsedHero.image = imageUrl;

    if (!parsedSeo.ogImage) {
      parsedSeo.ogImage = imageUrl;
    }
    if (!parsedSeo.slug) {
      parsedSeo.slug = slug;
    }

    const servicePage = await ServicePage.create({
      categoryId,
      title,
      slug,
      hero: parsedHero,
      description,
      features: parsedFeatures,
      requirements: parsedRequirements,
      faqs: parsedFaqs,
      cta: parsedCta,
      seo: parsedSeo,
      isActive: isActive !== undefined ? isActive === "true" || isActive === true : true,
    });

    await recordAdminActivity(req, "Service Management", `Created ${servicePage.title}`, "/admin/service-pages");
    res.status(201).json({
      success: true,
      message: "Service page created successfully",
      data: servicePage,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Service Pages
exports.getServicePages = async (req, res) => {
  try {
    const { categoryId, all } = req.query;
    const filter = {};
    if (categoryId) filter.categoryId = categoryId;
    if (all !== "true") filter.isActive = true;

    const pages = await ServicePage.find(filter).populate("categoryId", "name slug").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: pages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Service Page by ID (Admin)
exports.getServicePageById = async (req, res) => {
  try {
    const page = await ServicePage.findById(req.params.id).populate("categoryId", "name slug");

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Service page not found",
      });
    }

    res.status(200).json({
      success: true,
      data: page,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Public Service Page by Category and Page Slugs
exports.getPublicServicePage = async (req, res) => {
  try {
    const { categorySlug, serviceSlug } = req.params;

    const category = await ServiceCategory.findOne({ slug: categorySlug, isActive: true });
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found or inactive.",
      });
    }

    const page = await ServicePage.findOne({
      categoryId: category._id,
      slug: serviceSlug,
      isActive: true,
    }).populate("categoryId", "name slug icon");

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Service page not found or inactive.",
      });
    }

    res.status(200).json({
      success: true,
      data: page,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Service Page
exports.updateServicePage = async (req, res) => {
  try {
    const {
      categoryId,
      title,
      hero,
      description,
      features,
      requirements,
      faqs,
      cta,
      seo,
      isActive,
    } = req.body;

    const page = await ServicePage.findById(req.params.id);
    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Service page not found",
      });
    }

    if (categoryId && categoryId !== page.categoryId.toString()) {
      const category = await ServiceCategory.findById(categoryId);
      if (!category) {
        return res.status(400).json({
          success: false,
          message: "Invalid categoryId. Category not found.",
        });
      }
      page.categoryId = categoryId;
    }

    if (title && title !== page.title) {
      const slug = slugify(title);
      const existing = await ServicePage.findOne({ slug, _id: { $ne: req.params.id } });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `A service page with title/slug "${title}" already exists.`,
        });
      }
      page.title = title;
      page.slug = slug;
    }

    let imageUrl = page.hero.image;
    if (req.file) {
      try {
        imageUrl = await uploadToCloudinary(req.file.buffer);
      } catch (uploadError) {
        return res.status(400).json({
          success: false,
          message: `Image upload failed: ${uploadError.message}. Please configure Cloudinary credentials.`,
        });
      }
    }

    const parsedHero = parseField(hero) || {};
    const parsedFeatures = parseField(features) || [];
    const parsedRequirements = parseField(requirements) || [];
    const parsedFaqs = parseField(faqs) || [];
    const parsedCta = parseField(cta) || {};
    const parsedSeo = parseField(seo) || {};

    parsedHero.image = imageUrl;

    if (!parsedSeo.ogImage) {
      parsedSeo.ogImage = imageUrl;
    }
    if (!parsedSeo.slug) {
      parsedSeo.slug = page.slug;
    }

    if (hero !== undefined) page.hero = parsedHero;
    else if (req.file) page.hero.image = imageUrl;
    if (description !== undefined) page.description = description;
    if (features !== undefined) page.features = parsedFeatures;
    if (requirements !== undefined) page.requirements = parsedRequirements;
    if (faqs !== undefined) page.faqs = parsedFaqs;
    if (cta !== undefined) page.cta = parsedCta;
    if (seo !== undefined) page.seo = parsedSeo;
    const wasActive = page.isActive;
    if (isActive !== undefined) {
      page.isActive = isActive === "true" || isActive === true;
    }

    await page.save();
    const operation = page.isActive === wasActive ? "Updated" : page.isActive ? "Published" : "Unpublished";
    await recordAdminActivity(req, "Service Management", `${operation} ${page.title}`, "/admin/service-pages");

    res.status(200).json({
      success: true,
      message: "Service page updated successfully",
      data: page,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Service Page
exports.deleteServicePage = async (req, res) => {
  try {
    const page = await ServicePage.findByIdAndDelete(req.params.id);

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Service page not found",
      });
    }

    await recordAdminActivity(req, "Service Management", `Deleted ${page.title}`, "/admin/service-pages");
    res.status(200).json({
      success: true,
      message: "Service page deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
