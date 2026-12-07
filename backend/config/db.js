const mongoose = require("mongoose");

// Fail DB queries immediately when not connected instead of hanging ~10s.
mongoose.set("bufferCommands", false);

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error.message);
    console.warn(
      "⚠️  Continuing without a database — API routes that need MongoDB will return errors."
    );
  }
};

module.exports = connectDB;
