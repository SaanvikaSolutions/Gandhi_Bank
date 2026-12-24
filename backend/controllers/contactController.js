const Contact = require("../models/Contact");
const Branch = require("../models/about/Branch");
const { isObjectIdOrHexString } = require("mongoose");
const { adminName, recordAdminActivity } = require("../utils/adminActivity");

exports.createContact = async (req, res) => {
  try {
    const { name, email, phone, requestType, subject, message } = req.body;
    if (requestType === "Product Enquiry") {
      return res.status(400).json({ success: false, message: "Use the product enquiry form." });
    }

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

exports.createProductEnquiry = async (req, res) => {
  const { name, phone, product, branchId, amount, submissionId } = req.body ?? {};
  const customer = typeof name === "string" ? name.trim() : "";
  const title = typeof product === "string" ? product.trim() : "";
  const telephone = typeof phone === "string" ? phone.trim() : "";
  const digits = telephone.replace(/\D/g, "");
  if (!customer || customer.length > 100 || !title || title.length > 160 ||
      !/^\+?[\d ()-]+$/.test(telephone) || telephone.length > 30 || digits.length < 10 || digits.length > 15 ||
      !Number.isSafeInteger(amount) || amount < 1 || !isObjectIdOrHexString(branchId) ||
      typeof submissionId !== "string" || !/^[a-f\d]{24}$/.test(submissionId)) {
    return res.status(400).json({ success: false, message: "Enter a valid name, phone number, amount in rupees and branch." });
  }

  const phoneNumber = telephone.startsWith("+") ? `+${digits}` : digits;
  const requestType = "Product Enquiry";
  const matchesSubmission = {
    _id: submissionId, requestType, name: customer, phone: phoneNumber,
    "product.title": title, "product.amount": amount, "product.branch": branchId,
  };
  const respond = (status) => res.status(status).json({ success: true, message: "Your enquiry was received." });
  const unavailable = () => res.status(500).json({ success: false, message: "Your enquiry could not be sent. Please try again." });
  try {
    if (await Contact.exists(matchesSubmission)) return respond(200);
    const branch = await Branch.findOne({ _id: branchId, status: "Active" }).select("name").lean();
    if (!branch) return res.status(400).json({ success: false, message: "That branch is no longer available. Choose another branch." });

    await Contact.create({
      _id: submissionId,
      name: customer,
      phone: phoneNumber,
      requestType,
      subject: `${title} enquiry`,
      message: `Requested amount is INR ${amount.toLocaleString("en-IN")}.\nPreferred branch is ${branch.name}.`,
      product: { title, amount, branch: branch._id, branchName: branch.name },
    });
    return respond(201);
  } catch (error) {
    if (error.code !== 11000) return unavailable();
    try {
      if (await Contact.exists(matchesSubmission)) return respond(200);
      return res.status(409).json({ success: false, message: "This submission could not be accepted. Reload the page and try again." });
    } catch {
      return unavailable();
    }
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
