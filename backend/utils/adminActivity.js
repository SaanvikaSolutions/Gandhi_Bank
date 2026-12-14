const AdminActivity = require("../models/AdminActivity");

function adminName(req) {
  return req.admin?.name || "Administrator";
}

async function recordAdminActivity(req, area, action, path) {
  try {
    await AdminActivity.create({ area, action, actor: adminName(req), path });
  } catch (error) {
    // The primary write has already succeeded. Avoid asking callers to retry it.
    console.error("Could not record admin activity:", error.name);
  }
}

module.exports = { adminName, recordAdminActivity };
