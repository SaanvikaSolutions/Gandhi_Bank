const mongoose = require("mongoose");

module.exports = async function saveRecordOrder(Model, { records, field, tieOrder, label, onSaved }, res) {
  if (!Array.isArray(records) || records.length === 0 || records.some(item =>
    typeof item?._id !== "string" || !mongoose.isObjectIdOrHexString(item._id) || !Number.isFinite(item.order)
  )) {
    return res.status(400).json({ success: false, message: "Provide the " + label + " and their saved order values." });
  }
  const expected = new Map(records.map(item => [item._id.toLowerCase(), item.order]));
  if (expected.size !== records.length) {
    return res.status(400).json({ success: false, message: "Each entry can appear only once." });
  }

  try {
    const saved = await Model.db.transaction(async session => {
      const current = await Model.find().select(field).session(session).lean();
      if (current.length !== expected.size || current.some(item => expected.get(String(item._id)) !== (item[field] ?? 0))) {
        return null;
      }
      await Model.bulkWrite(records.map((item, index) => ({
        updateOne: { filter: { _id: item._id }, update: { $set: { [field]: index + 1 } } },
      })), { session });
      return Model.find().sort({ [field]: 1, createdAt: tieOrder }).session(session).lean();
    });
    if (!saved) {
      return res.status(409).json({ success: false, message: "The saved order changed. Reload it before reordering." });
    }
    await onSaved?.();
    return res.status(200).json({ success: true, data: saved });
  } catch (error) {
    if (error.code === 20) {
      return res.status(503).json({ success: false, message: "Saving order requires a MongoDB replica set or Atlas." });
    }
    return res.status(500).json({ success: false, message: "Could not save the order." });
  }
};
