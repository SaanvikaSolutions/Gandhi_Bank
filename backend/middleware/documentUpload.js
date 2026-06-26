const multer = require("multer");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Accept pdf and common document formats only
  if (!file.originalname.match(/\.(pdf|doc|docx|xls|xlsx|ppt|pptx)$/i)) {
    return cb(new Error("Only PDF and document files are allowed!"), false);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

module.exports = upload;
