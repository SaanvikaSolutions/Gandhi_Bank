const Download = require(
  "../models/Download"
);

exports.createDownload =
  async (req, res) => {
    try {
      const download =
        await Download.create({
          title: req.body.title,
          category:
            req.body.category,

          fileName:
            req.file.filename,

          fileUrl:
            "/uploads/downloads/" +
            req.file.filename,

          fileSize:
            (
              req.file.size /
              1024
            ).toFixed(2) +
            " KB",
        });

      res.status(201).json({
        success: true,
        data: download,
      });
    } catch (error) {
      res.status(500).json({
        message:
          error.message,
      });
    }
  };

exports.getDownloads =
  async (req, res) => {
    const downloads =
      await Download.find().sort({
        createdAt: -1,
      });

    res.json({
      success: true,
      data: downloads,
    });
  };



  exports.deleteDownload = async (
  req,
  res
) => {
  try {
    const download =
      await Download.findById(
        req.params.id
      );

    if (!download) {
      return res.status(404).json({
        success: false,
        message:
          "Document not found",
      });
    }

    await Download.findByIdAndDelete(
      req.params.id
    );

    res.status(200).json({
      success: true,
      message:
        "Document deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error.message,
    });
  }
};