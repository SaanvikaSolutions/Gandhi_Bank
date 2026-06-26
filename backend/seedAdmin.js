const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

const Admin = require("./models/Admin");

dotenv.config();

mongoose.connect(process.env.MONGO_URI);

async function seed() {
  const hash = await bcrypt.hash(
    "Admin@1234",
    10
  );

  await Admin.create({
    name: "Super Admin",
    email: "admin2@gandhibank.com",
    password: hash,
  });

  console.log("Admin Created");

  process.exit();
}

seed();