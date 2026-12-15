const Branch = require("../../models/about/Branch");
const { recordAdminActivity } = require("../../utils/adminActivity");

// @desc    Create a new branch
exports.createBranch = async (req, res) => {
  try {
    const branch = new Branch(req.body);
    await branch.save();
    await recordAdminActivity(req, "Branches", `Created ${branch.name}`, "/admin/branches");
    res.status(201).json(branch);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all branches (Public)
exports.getBranches = async (req, res) => {
  try {
    const branches = await Branch.find({ status: "Active" }).sort({ createdAt: -1 });
    res.json(branches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single branch by ID
exports.getBranch = async (req, res) => {
  try {
    const branch = await Branch.findById(req.params.id);
    if (!branch) return res.status(404).json({ message: "Branch not found" });
    res.json(branch);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update branch details
exports.updateBranch = async (req, res) => {
  try {
    const branch = await Branch.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!branch) return res.status(404).json({ message: "Branch not found" });
    await recordAdminActivity(req, "Branches", `Updated ${branch.name}`, "/admin/branches");
    res.json(branch);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a branch
exports.deleteBranch = async (req, res) => {
  try {
    const branch = await Branch.findByIdAndDelete(req.params.id);
    if (!branch) return res.status(404).json({ message: "Branch not found" });
    await recordAdminActivity(req, "Branches", `Deleted ${branch.name}`, "/admin/branches");
    res.json({ message: "Branch deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
