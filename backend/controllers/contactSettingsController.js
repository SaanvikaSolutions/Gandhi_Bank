const ContactSettings = require("../models/ContactSettings");
const { recordAdminActivity } = require("../utils/adminActivity");


// GET Contact Settings
exports.getContactSettings = async (req, res) => {
  try {
    let settings = await ContactSettings.findOne();

    // create one automatically if empty
    if (!settings) {
      settings = await ContactSettings.create({});
    }

    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// UPDATE Contact Settings
exports.updateContactSettings = async (req, res) => {
  try {
    let settings = await ContactSettings.findOne();

    if (!settings) {
      settings = await ContactSettings.create(req.body);
    } else {
      Object.assign(settings, req.body);
      await settings.save();
    }

    await recordAdminActivity(req, "Contact Settings", "Updated public contact details", "/admin/contact-settings");
    res.status(200).json({
      success: true,
      message: "Contact settings updated successfully.",
      data: settings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



exports.createContactSettings = async (req, res) => {
  try {
    const existing = await ContactSettings.findOne();

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Contact settings already exist."
      });
    }

    const settings = await ContactSettings.create(req.body);
    await recordAdminActivity(req, "Contact Settings", "Created public contact details", "/admin/contact-settings");

    res.status(201).json({
      success: true,
      message: "Contact settings created successfully.",
      data: settings
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
