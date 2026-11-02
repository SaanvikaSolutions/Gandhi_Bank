const mongoose = require("mongoose");
const dotenv = require("dotenv");
const History = require("./models/History");

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB for seeding..."))
  .catch(err => {
    console.error("DB connection error:", err);
    process.exit(1);
  });

const milestones = [
  { year: "1928", event: "Gandhi Co-operative Urban Bank was established with a vision to serve the community" },
  { year: "1950", event: "Expanded operations with the opening of 5 new branches across the region" },
  { year: "1975", event: "Introduced modern banking facilities and mechanized operations" },
  { year: "1990", event: "Computerization of banking operations for enhanced efficiency" },
  { year: "2000", event: "Launch of Internet Banking and ATM services" },
  { year: "2010", event: "Introduction of Mobile Banking and SMS Banking services" },
  { year: "2020", event: "Digital transformation with UPI and enhanced online services" },
  { year: "2023", event: "Celebrating 95 years of excellence in banking services" },
];

async function seed() {
  try {
    await mongoose.connection.asPromise();

    // Upsert by year so re-running never duplicates a milestone
    for (const milestone of milestones) {
      await History.updateOne({ year: milestone.year }, { $set: milestone }, { upsert: true });
    }
    console.log(`Successfully seeded ${milestones.length} history milestones.`);
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    mongoose.connection.close();
    process.exit();
  }
}

seed();
