const LoanCategory = require("../models/LoanCategory");
const Loan = require("../models/Loan");
const saveRecordOrder = require("./saveRecordOrder");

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

// Create Category
exports.createCategory = async (req, res) => {
  try {
    const { name, icon, order, isActive } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const slug = slugify(name);

    // Check duplicate slug
    const existing = await LoanCategory.findOne({ slug });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Category with name/slug "${name}" already exists.`,
      });
    }

    const category = await LoanCategory.create({
      name,
      slug,
      icon,
      order: order !== undefined ? Number(order) : 0,
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Categories
exports.getCategories = async (req, res) => {
  try {
    const { all } = req.query;
    
    // Admin gets all; public gets only active
    const filter = all === "true" ? {} : { isActive: true };

    const categories = await LoanCategory.find(filter).sort({ order: 1, createdAt: 1 });

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Category
exports.getCategory = async (req, res) => {
  try {
    const category = await LoanCategory.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Category
exports.updateCategory = async (req, res) => {
  try {
    const { name, icon, order, isActive } = req.body;
    const category = await LoanCategory.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    if (name && name !== category.name) {
      const slug = slugify(name);
      const existing = await LoanCategory.findOne({ slug, _id: { $ne: req.params.id } });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Category with name/slug "${name}" already exists.`,
        });
      }
      category.name = name;
      category.slug = slug;
    }

    if (icon !== undefined) category.icon = icon;
    if (order !== undefined) category.order = Number(order);
    if (isActive !== undefined) category.isActive = isActive;

    await category.save();

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.reorderCategories = (req, res) =>
  saveRecordOrder(LoanCategory, { records: req.body?.categories, field: "order", tieOrder: 1, label: "categories" }, res);

// Delete Category
exports.deleteCategory = async (req, res) => {
  try {
    const categoryId = req.params.id;

    // Check if category is referenced in any Loan
    const loanCount = await Loan.countDocuments({ categoryId });
    if (loanCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete category because it contains active loans. Please delete or move the loans first.",
      });
    }

    const category = await LoanCategory.findByIdAndDelete(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Category Tree (Categories + Nested Loans)
exports.getCategoryTree = async (req, res) => {
  try {
    // Public tree gets only active categories
    const categories = await LoanCategory.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean();

    // Fetch active loans for active categories
    const categoryIds = categories.map((c) => c._id);
    const loans = await Loan.find({
      categoryId: { $in: categoryIds },
      isActive: true,
    })
      .select("title slug categoryId")
      .lean();

    // Map loans to categories
    const tree = categories.map((category) => {
      const categoryLoans = loans.filter(
        (l) => l.categoryId.toString() === category._id.toString()
      );
      return {
        ...category,
        loans: categoryLoans,
      };
    });

    res.status(200).json({
      success: true,
      data: tree,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
