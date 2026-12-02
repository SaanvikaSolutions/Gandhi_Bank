const saveRecordOrder = require("./saveRecordOrder");
const ServiceCategory = require("../models/ServiceCategory");
const ServicePage = require("../models/ServicePage");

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

    const existing = await ServiceCategory.findOne({ slug });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Category with name/slug "${name}" already exists.`,
      });
    }

    const category = await ServiceCategory.create({
      name,
      slug,
      icon,
      order: order !== undefined ? Number(order) : 0,
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(201).json({
      success: true,
      message: "Service category created successfully",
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
    const filter = all === "true" ? {} : { isActive: true };

    const categories = await ServiceCategory.find(filter).sort({ order: 1, createdAt: 1 });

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
    const category = await ServiceCategory.findById(req.params.id);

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
    const category = await ServiceCategory.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    if (name && name !== category.name) {
      const slug = slugify(name);
      const existing = await ServiceCategory.findOne({ slug, _id: { $ne: req.params.id } });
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

// Delete Category
exports.deleteCategory = async (req, res) => {
  try {
    const categoryId = req.params.id;

    // Prevent deletion if referenced in ServicePages
    const pageCount = await ServicePage.countDocuments({ categoryId });
    if (pageCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete service category because it contains service pages. Please delete or move those pages first.",
      });
    }

    const category = await ServiceCategory.findByIdAndDelete(categoryId);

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

// Get Category Tree (Categories + Nested Service Pages)
exports.getCategoryTree = async (req, res) => {
  try {
    const categories = await ServiceCategory.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean();
    const categoryIds = categories.map((c) => c._id);
    
    const pages = await ServicePage.find({
      categoryId: { $in: categoryIds },
      isActive: true,
    })
      .select("title slug categoryId")
      .lean();

    const tree = categories.map((category) => {
      const categoryPages = pages.filter(
        (p) => p.categoryId.toString() === category._id.toString()
      );
      return {
        ...category,
        loans: categoryPages, // mapping to 'loans' or 'pages' dynamically, let's name it 'pages' or 'loans' so it's consistent. We will map to both 'pages' and 'loans' (or just 'loans' so that Navbar doesn't need custom logic!)
        pages: categoryPages,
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

exports.reorderCategories = (req, res) =>
  saveRecordOrder(ServiceCategory, { records: req.body?.categories, field: "order", tieOrder: 1, label: "categories" }, res);
