const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { ledgerConfig } = require("../config/documentLedger");
const { recordAdminActivity } = require("../utils/adminActivity");

function publicProfile(admin) {
  return { id: admin._id, name: admin.name, email: admin.email, role: admin.role };
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({
      email,
    });

    if (!admin) {
      return res.status(401).json({
        message: "Invalid Credentials",
      });
    }

    const isMatch =
      await bcrypt.compare(
        password,
        admin.password
      );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid Credentials",
      });
    }

    const token = jwt.sign(
      {
        id: admin._id,
        role: admin.role,
        sessionVersion: admin.sessionVersion ?? 0,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.json({
      token,
      user: publicProfile(admin),
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getProfile = async (req, res) => {
  const admin = await Admin.findById(req.user.id).select("name email role").lean();
  if (!admin) return res.status(401).json({ message: "Session expired" });
  const config = ledgerConfig();
  res.set("Cache-Control", "no-store").json({
    user: publicProfile(admin),
    expiresAt: req.user.exp ? new Date(req.user.exp * 1000).toISOString() : null,
    verification: { configured: Boolean(config), chainId: config?.chainId ?? null },
  });
};

exports.updateProfile = async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  if (!name || name.length > 100) return res.status(400).json({ message: "Enter a display name up to 100 characters." });
  const admin = await Admin.findByIdAndUpdate(req.user.id, { $set: { name } }, { new: true }).select("name email role").lean();
  if (!admin) return res.status(401).json({ message: "Session expired" });
  if (req.admin?.name !== name) await recordAdminActivity(req, "General Settings", "Updated admin display name", "/admin/settings");
  res.json({ user: publicProfile(admin) });
};

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (typeof currentPassword !== "string" || !currentPassword || typeof newPassword !== "string" ||
      newPassword.length < 12 || Buffer.byteLength(newPassword) > 72 || currentPassword === newPassword) {
    return res.status(400).json({ message: "Choose a different password with at least 12 characters and at most 72 bytes." });
  }
  const admin = await Admin.findById(req.user.id).select("password").lean();
  if (!admin || !await bcrypt.compare(currentPassword, admin.password)) {
    return res.status(400).json({ message: "The current password is incorrect." });
  }
  const password = await bcrypt.hash(newPassword, 12);
  const result = await Admin.updateOne({ _id: admin._id, password: admin.password }, {
    $set: { password }, $inc: { sessionVersion: 1 },
  });
  if (!result.modifiedCount) return res.status(409).json({ message: "The password changed during this request. Sign in again." });
  res.json({ success: true });
};
