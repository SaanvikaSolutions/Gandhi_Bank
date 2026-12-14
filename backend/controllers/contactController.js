const Contact = require("../models/Contact");
const { isObjectIdOrHexString } = require("mongoose");
const { adminName, recordAdminActivity } = require("../utils/adminActivity");

exports.createContact = async (req, res) => {
  try {
    const { name, email, phone, requestType, subject, message } = req.body;

    const contact = await Contact.create({
      name,
      email,
      phone,
      requestType,
      subject,
      message,
    });

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: contact,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

exports.getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

exports.deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Contact deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body ?? {};
    if (!["Pending", "Completed"].includes(status)) return res.status(400).json({ message: "Choose a valid enquiry status." });
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { $set: { status, lastHandledAt: new Date(), lastHandledBy: adminName(req) } },
      { new: true, runValidators: true }
    );
    if (!contact) return res.status(404).json({ message: "Contact not found" });
    await recordAdminActivity(req, "Contact Enquiries", status === "Completed" ? "Completed enquiry" : "Reopened enquiry", `/admin/contacts?id=${contact._id}`);

    res.status(200).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

exports.updateNote = async (req, res) => {
  if (!isObjectIdOrHexString(req.params.id)) return res.status(404).json({ message: "Contact not found" });
  const note = typeof req.body?.note === "string" ? req.body.note.trim() : null;
  if (note === null || note.length > 1000) return res.status(400).json({ message: "Enter an internal note of up to 1,000 characters." });

  const contact = await Contact.findByIdAndUpdate(req.params.id, {
    $set: { internalNote: note, lastHandledAt: new Date(), lastHandledBy: adminName(req) },
  }, { new: true, runValidators: true });
  if (!contact) return res.status(404).json({ message: "Contact not found" });
  await recordAdminActivity(req, "Contact Enquiries", note ? "Updated internal note" : "Removed internal note", `/admin/contacts?id=${contact._id}`);
  res.json({ data: contact });
};
