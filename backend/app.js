const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");


const app = express();

// ================================
// Middleware
// ================================
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

// ================================
// Static Files
// ================================
app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);

app.get("/check-uploads", (req, res) => {
  const folder = path.join(__dirname, "uploads/downloads");

  res.json({
    exists: fs.existsSync(folder),
    files: fs.existsSync(folder)
      ? fs.readdirSync(folder)
      : [],
  });
});

// ================================
// Health Check
// ================================
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    app: "Gandhi Urban Bank API",
    status: "Running",
    timestamp: new Date(),
  });
});

// ================================
// API Routes
// ================================
app.use("/api/document-proofs", require("./routes/documentProofRoutes"));

app.use(
  "/api/auth",
  require("./routes/authRoutes")
);

app.use(
  "/api/auctions",
  require("./routes/auctionRoutes")
);

app.use(
  "/api/downloads",
  require("./routes/downloadRoutes")
);

app.use(
  "/api/auditors-reports",
  require("./routes/auditorsReportRoutes")
);

app.use(
  "/api/annual-reports",
  require("./routes/annualReportRoutes")
);



app.use(
  "/api/contact",
  require("./routes/contactRoutes")
);


app.use(
  "/api/careers",
  require("./routes/careerRoutes")
);


app.use(
  "/api/applications",
  require("./routes/applicationRoutes")
);


app.use("/api/contact-settings", require("./routes/contactSettingsRoutes"));

app.use(
  "/api/history",
  require("./routes/historyRoutes")
);

app.use(
  "/api/management",
  require("./routes/managementRoutes")
);

app.use(
  "/api/media",
  require("./routes/mediaRoutes")
);

app.use(
  "/api/loan-categories",
  require("./routes/loanCategoryRoutes")
);

app.use(
  "/api/loans",
  require("./routes/loanRoutes")
);

app.use(
  "/api/service-categories",
  require("./routes/serviceCategoryRoutes")
);

app.use(
  "/api/service-pages",
  require("./routes/servicePageRoutes")
);

app.use(
  "/api/hero-banners",
  require("./routes/heroBannerRoutes")
);

app.use(
  "/api/interest-rates",
  require("./routes/interestRateRoutes")
);

///////////////   About Routes   ///////////////
///////////////   About Routes   ///////////////
app.use(
  "/api/about", 
  require("./routes/about/aboutRoutes") // CORRECT: links to the parent router
);

// ================================
// 404 Handler
// ================================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route Not Found - ${req.originalUrl}`,
  });
});

// ================================
// Global Error Handler
// ================================
app.use(
  (err, req, res, next) => {
    console.error(err);

    res.status(
      err.statusCode || 500
    ).json({
      success: false,
      message:
        err.message ||
        "Internal Server Error",
    });
  }
);

module.exports = app;
