const Auction = require("../models/Auction");
const { recordAdminActivity } = require("../utils/adminActivity");

const auctionDateFormat = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function auctionDay(date) {
  const parts = auctionDateFormat.formatToParts(date);
  const value = (type) => Number(parts.find((part) => part.type === type).value);
  return value("year") * 10000 + value("month") * 100 + value("day");
}

function auctionResponse(auction, today = auctionDay(new Date())) {
  const data = auction.toJSON();
  if (
    (data.status === "Upcoming" || data.status === "Live") &&
    data.auctionDate &&
    auctionDay(data.auctionDate) < today
  ) {
    data.status = "Completed";
  }
  return data;
}

// Create Auction
exports.createAuction = async (req, res) => {
  try {
    const auction = new Auction(req.body);

    if (req.file) {
      auction.image = req.file.filename;
    }

    await auction.save();
    await recordAdminActivity(req, "Auctions", `Created ${auction.property}`, "/admin/auctions");

    res.status(201).json({
      success: true,
      message: "Auction created successfully",
      data: auctionResponse(auction),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Auctions
exports.getAllAuctions = async (req, res) => {
  try {
    const auctions = await Auction.find().sort({
      createdAt: -1,
    });
    const today = auctionDay(new Date());

    res.status(200).json({
      success: true,
      count: auctions.length,
      data: auctions.map((auction) => auctionResponse(auction, today)),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Auction
exports.getAuctionById = async (req, res) => {
  try {
    const auction = await Auction.findById(req.params.id);

    if (!auction) {
      return res.status(404).json({
        success: false,
        message: "Auction not found",
      });
    }

    res.status(200).json({
      success: true,
      data: auctionResponse(auction),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Auction
exports.updateAuction = async (req, res) => {
  try {
    const auction = await Auction.findById(req.params.id);

    if (!auction) {
      return res.status(404).json({
        success: false,
        message: "Auction not found",
      });
    }

    if (req.file) {
      req.body.image = req.file.filename;
    }

    const updatedAuction = await Auction.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );
    if (updatedAuction) await recordAdminActivity(req, "Auctions", `Updated ${updatedAuction.property}`, "/admin/auctions");

    res.status(200).json({
      success: true,
      message: "Auction updated successfully",
      data: updatedAuction && auctionResponse(updatedAuction),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Auction
exports.deleteAuction = async (req, res) => {
  try {
    const auction = await Auction.findById(req.params.id);

    if (!auction) {
      return res.status(404).json({
        success: false,
        message: "Auction not found",
      });
    }

    await Auction.findByIdAndDelete(req.params.id);
    await recordAdminActivity(req, "Auctions", `Deleted ${auction.property}`, "/admin/auctions");

    res.status(200).json({
      success: true,
      message: "Auction deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
