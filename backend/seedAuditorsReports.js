const mongoose = require("mongoose");
const dotenv = require("dotenv");
const AuditorsReport = require("./models/AuditorsReport");

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB for seeding Auditors Reports..."))
  .catch(err => {
    console.error("DB connection error:", err);
    process.exit(1);
  });

const sampleReports = [
  {
    year: "FY 2024-25",
    title: "Independent Auditor's Report",
    published: "31 May 2025",
    fileName: "auditors-report-2025.pdf",
    fileUrl: "/auditors-report-2025.pdf",
    fileSize: "3.2 MB",
  },
  {
    year: "FY 2023-24",
    title: "Independent Auditor's Report",
    published: "30 May 2024",
    fileName: "auditors-report-2024.pdf",
    fileUrl: "/auditors-report-2024.pdf",
    fileSize: "2.9 MB",
  },
  {
    year: "FY 2022-23",
    title: "Independent Auditor's Report",
    published: "29 May 2023",
    fileName: "auditors-report-2023.pdf",
    fileUrl: "/auditors-report-2023.pdf",
    fileSize: "2.8 MB",
  },
];

async function seed() {
  try {
    // Clear existing report entries if any
    await AuditorsReport.deleteMany({ title: "Independent Auditor's Report" });
    console.log("Cleared existing matching sample reports");

    const created = await AuditorsReport.create(sampleReports);
    console.log(`Successfully seeded ${created.length} auditor reports.`);
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    mongoose.connection.close();
    process.exit();
  }
}

seed();
