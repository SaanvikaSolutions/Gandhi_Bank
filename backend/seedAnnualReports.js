const mongoose = require("mongoose");
const dotenv = require("dotenv");
const AnnualReport = require("./models/AnnualReport");

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB for seeding Annual Reports..."))
  .catch(err => {
    console.error("DB connection error:", err);
    process.exit(1);
  });

const sampleReports = [
  {
    year: "2024-25",
    title: "Annual Report 2024-25",
    description:
      "The Gandhi Co-operative Urban Bank Ltd., Vijayawada Balance Sheet as on 31-03-2025 under the Third Schedule (Section 29) of the Banking Regulation Act, 1949.",
    fileName: "annual-report-2024-25.pdf",
    fileUrl: "/annual-reports/annual-report-2024-25.pdf",
    fileSize: "3.5 MB",
  },
];

async function seed() {
  try {
    // Clear existing reports
    await AnnualReport.deleteMany({ title: "Annual Report 2024-25" });
    console.log("Cleared existing matching sample annual reports");

    const created = await AnnualReport.create(sampleReports);
    console.log(`Successfully seeded ${created.length} annual reports.`);
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    mongoose.connection.close();
    process.exit();
  }
}

seed();
