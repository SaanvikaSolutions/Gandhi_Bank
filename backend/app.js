const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const adminAuth = require("./middleware/adminAuth");
const Application = require("./models/Application");
const Contact = require("./models/Contact");
const DocumentProof = require("./models/DocumentProof");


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
const uploadsRoot = path.join(__dirname, "uploads");
const applicantFiles = path.join(uploadsRoot, "applications");
app.use(
  "/uploads",
  async (req, res, next) => {
    let requested;
    try {
      requested = path.join(uploadsRoot, decodeURIComponent(req.path).replace(/\\/g, "/"));
    } catch {
      return res.sendStatus(400);
    }
    // Check the canonical path so encoded paths and filesystem aliases get the same protection.
    const destination = await fs.promises.realpath(requested).catch(() => requested);
    const relative = path.relative(applicantFiles, destination);
    if (!relative || (!relative.startsWith(".." + path.sep) && relative !== ".." && !path.isAbsolute(relative))) {
      return res.sendStatus(404);
    }
    next();
  },
  express.static(uploadsRoot)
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
app.use("/api/admin", require("./routes/adminWorkflowRoutes"));
app.get("/api/admin/queue-counts", adminAuth, async (_req, res) => {
  const [proofs, contacts, applicants] = await Promise.allSettled([
    DocumentProof.countDocuments({ status: "pending" }),
    Contact.countDocuments({ status: "Pending" }),
    Application.countDocuments({ status: "Applied" }),
  ]);
  const counts = {};
  if (proofs.status === "fulfilled") counts["document-verification"] = proofs.value;
  if (contacts.status === "fulfilled") counts.contacts = contacts.value;
  if (applicants.status === "fulfilled") counts.applicants = applicants.value;
  res.set("Cache-Control", "no-store").json({ counts });
});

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
