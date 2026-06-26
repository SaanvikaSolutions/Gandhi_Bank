const History = require("../models/History");

// Create History Milestone
exports.createHistory = async (req, res) => {
  try {
    const history = await History.create(req.body);

    res.status(201).json({
      success: true,
      message: "History milestone added successfully",
      data: history,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All History Milestones
exports.getHistories = async (req, res) => {
  try {
    const histories = await History.find();

    res.status(200).json({
      success: true,
      data: histories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single History Milestone
exports.getHistory = async (req, res) => {
  try {
    const history = await History.findById(req.params.id);

    if (!history) {
      return res.status(404).json({
        success: false,
        message: "History milestone not found",
      });
    }

    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update History Milestone
exports.updateHistory = async (req, res) => {
  try {
    const history = await History.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "History milestone updated successfully",
      data: history,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete History Milestone
exports.deleteHistory = async (req, res) => {
  try {
    await History.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "History milestone deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
