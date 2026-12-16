const { randomUUID } = require("node:crypto");
const { isObjectIdOrHexString } = require("mongoose");

module.exports = function updateArchiveDocument(Model, fields, upload) {
  return async (req, res) => {
    const { id } = req.params;
    if (!isObjectIdOrHexString(id)) {
      return res.status(400).json({ success: false, message: "Choose a valid archive record." });
    }

    const updates = {};
    for (const field of fields) {
      if (!Object.hasOwn(req.body ?? {}, field)) continue;
      const value = req.body[field];
      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({ success: false, message: "Complete all required document details." });
      }
      updates[field] = value.trim();
    }

    const { file } = req;
    if (!file && !Object.keys(updates).length) {
      return res.status(400).json({ success: false, message: "Enter a change or choose a replacement PDF." });
    }
    if (file && (!/\.pdf$/i.test(file.originalname) || file.buffer.subarray(0, 5).toString() !== "%PDF-")) {
      return res.status(400).json({ success: false, message: "Choose a valid PDF file." });
    }

    const unavailable = () => res.status(404).json({ success: false, message: "Archive record not found." });
    try {
      if (file) {
        if (!await Model.exists({ _id: id })) return unavailable();
        try {
          updates.fileUrl = await upload(file.buffer, randomUUID() + "-" + file.originalname);
        } catch {
          return res.status(502).json({ success: false, message: "The replacement PDF could not be uploaded. Try again." });
        }
        updates.fileName = file.originalname;
        updates.fileSize = file.size > 1024 * 1024
          ? (file.size / (1024 * 1024)).toFixed(2) + " MB"
          : (file.size / 1024).toFixed(2) + " KB";
      }
      const document = await Model.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true });
      if (!document) return unavailable();
      return res.json({ success: true, data: document });
    } catch (error) {
      console.error("Could not update archive record:", error.name);
      return res.status(500).json({ success: false, message: "The archive record could not be updated. Try again." });
    }
  };
};
