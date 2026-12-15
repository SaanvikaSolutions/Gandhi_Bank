const Loan = require("../models/Loan");
const { recordAdminActivity } = require("../utils/adminActivity");
const LoanCategory = require("../models/LoanCategory");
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
      { folder: "gandhi_bank_loans" },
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

// Create Loan
exports.createLoan = async (req, res) => {
  try {
    const {
      categoryId,
      title,
      hero,
      highlights,
      description,
      eligibility,
      documents,
      features,
      terms,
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

    // Verify Category exists
    const category = await LoanCategory.findById(categoryId);
    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Invalid categoryId. Category not found.",
      });
    }

    const slug = slugify(title);

    // Check duplicate slug
    const existing = await Loan.findOne({ slug });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `A loan with title/slug "${title}" already exists.`,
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

    // Parse sub-objects/arrays if they are sent as JSON strings (multipart/form-data standard behavior)
    const parsedHero = parseField(hero) || {};
    const parsedHighlights = parseField(highlights) || {};
    const parsedEligibility = parseField(eligibility) || [];
    const parsedDocuments = parseField(documents) || [];
    const parsedFeatures = parseField(features) || [];
    const parsedTerms = parseField(terms) || [];
    const parsedFaqs = parseField(faqs) || [];
    const parsedCta = parseField(cta) || {};
    const parsedSeo = parseField(seo) || {};

    // Combine image into hero
    parsedHero.image = imageUrl;
    
    // Automatically fill SEO ogImage if not explicitly provided
    if (!parsedSeo.ogImage) {
      parsedSeo.ogImage = imageUrl;
    }
    if (!parsedSeo.slug) {
      parsedSeo.slug = slug;
    }

    const loan = await Loan.create({
      categoryId,
      title,
      slug,
      hero: parsedHero,
      highlights: parsedHighlights,
      description,
      eligibility: parsedEligibility,
      documents: parsedDocuments,
      features: parsedFeatures,
      terms: parsedTerms,
      faqs: parsedFaqs,
      cta: parsedCta,
      seo: parsedSeo,
      isActive: isActive !== undefined ? isActive === "true" || isActive === true : true,
    });

    await recordAdminActivity(req, "Loan Management", `Created ${loan.title}`, "/admin/loans");
    res.status(201).json({
      success: true,
      message: "Loan page created successfully",
      data: loan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Loans
exports.getLoans = async (req, res) => {
  try {
    const { categoryId, all } = req.query;
    
    const filter = {};
    if (categoryId) filter.categoryId = categoryId;
    if (all !== "true") filter.isActive = true;

    const loans = await Loan.find(filter).populate("categoryId", "name slug").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: loans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Loan by ID (Admin)
exports.getLoanById = async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id).populate("categoryId", "name slug");

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found",
      });
    }

    res.status(200).json({
      success: true,
      data: loan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Public Loan by Category and Loan Slugs
exports.getPublicLoan = async (req, res) => {
  try {
    const { categorySlug, loanSlug } = req.params;

    // 1. Find active Category
    const category = await LoanCategory.findOne({ slug: categorySlug, isActive: true });
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found or inactive.",
      });
    }

    // 2. Find active Loan under this category
    const loan = await Loan.findOne({
      categoryId: category._id,
      slug: loanSlug,
      isActive: true,
    }).populate("categoryId", "name slug icon");

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan page not found or inactive.",
      });
    }

    res.status(200).json({
      success: true,
      data: loan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Loan
exports.updateLoan = async (req, res) => {
  try {
    const {
      categoryId,
      title,
      hero,
      highlights,
      description,
      eligibility,
      documents,
      features,
      terms,
      faqs,
      cta,
      seo,
      isActive,
    } = req.body;

    const loan = await Loan.findById(req.params.id);
    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found",
      });
    }

    if (categoryId && categoryId !== loan.categoryId.toString()) {
      const category = await LoanCategory.findById(categoryId);
      if (!category) {
        return res.status(400).json({
          success: false,
          message: "Invalid categoryId. Category not found.",
        });
      }
      loan.categoryId = categoryId;
    }

    if (title && title !== loan.title) {
      const slug = slugify(title);
      const existing = await Loan.findOne({ slug, _id: { $ne: req.params.id } });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `A loan with title/slug "${title}" already exists.`,
        });
      }
      loan.title = title;
      loan.slug = slug;
    }

    let imageUrl = loan.hero.image;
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
    const parsedHighlights = parseField(highlights) || {};
    const parsedEligibility = parseField(eligibility) || [];
    const parsedDocuments = parseField(documents) || [];
    const parsedFeatures = parseField(features) || [];
    const parsedTerms = parseField(terms) || [];
    const parsedFaqs = parseField(faqs) || [];
    const parsedCta = parseField(cta) || {};
    const parsedSeo = parseField(seo) || {};

    // Combine image
    parsedHero.image = imageUrl;

    if (!parsedSeo.ogImage) {
      parsedSeo.ogImage = imageUrl;
    }
    if (!parsedSeo.slug) {
      parsedSeo.slug = loan.slug;
    }

    loan.hero = parsedHero;
    loan.highlights = parsedHighlights;
    if (description !== undefined) loan.description = description;
    if (eligibility !== undefined) loan.eligibility = parsedEligibility;
    if (documents !== undefined) loan.documents = parsedDocuments;
    if (features !== undefined) loan.features = parsedFeatures;
    if (terms !== undefined) loan.terms = parsedTerms;
    if (faqs !== undefined) loan.faqs = parsedFaqs;
    if (cta !== undefined) loan.cta = parsedCta;
    if (seo !== undefined) loan.seo = parsedSeo;
    const wasActive = loan.isActive;
    if (isActive !== undefined) {
      loan.isActive = isActive === "true" || isActive === true;
    }

    await loan.save();
    const operation = loan.isActive === wasActive ? "Updated" : loan.isActive ? "Published" : "Unpublished";
    await recordAdminActivity(req, "Loan Management", `${operation} ${loan.title}`, "/admin/loans");

    res.status(200).json({
      success: true,
      message: "Loan page updated successfully",
      data: loan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Loan
exports.deleteLoan = async (req, res) => {
  try {
    const loan = await Loan.findByIdAndDelete(req.params.id);

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found",
      });
    }

    await recordAdminActivity(req, "Loan Management", `Deleted ${loan.title}`, "/admin/loans");
    res.status(200).json({
      success: true,
      message: "Loan page deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
