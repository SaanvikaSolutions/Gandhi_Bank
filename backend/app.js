const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const path = require("path");

const app = express();

// ================================
// Middleware
// ================================
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://uat-portal-demo.netlify.app",
    ],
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
