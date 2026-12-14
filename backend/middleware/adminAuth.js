const jwt = require("jsonwebtoken");
const { isObjectIdOrHexString } = require("mongoose");
const Admin = require("../models/Admin");

module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        message: "Access denied",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (decoded.role !== "admin") {
      return res.status(403).json({
        message: "Admins only",
      });
    }

    if (!isObjectIdOrHexString(decoded.id)) return res.status(401).json({ message: "Invalid token" });
    req.user = decoded;
  } catch (err) {
    return res.status(401).json({
      message: "Invalid token",
    });
  }

  try {
    const admin = await Admin.findById(req.user.id).select("name role sessionVersion").lean();
    if (!admin || admin.role !== "admin" || (admin.sessionVersion ?? 0) !== (req.user.sessionVersion ?? 0)) {
      return res.status(401).json({ message: "Session expired" });
    }
    req.admin = admin;
    next();
  } catch (error) {
    next(error);
  }
};
