const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Branch = require("./models/about/Branch");

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB for seeding..."))
  .catch(err => {
    console.error("DB connection error:", err);
    process.exit(1);
  });

const mail = "gandhiheadoffice@gandhicub.com";
const workingDays = "Monday - Saturday";
const timings = "10:00 AM - 5:00 PM (2nd & 4th Saturday, Sunday closed)";

// Source: https://www.gandhicub.com/our_branches
const branches = [
  {
    name: "Head Office",
    address: "Door No.29-36-21, Museum Road, Governorpet, Vijayawada - 520 002",
    phone: "0866 2433379, 2436365",
    city: "Vijayawada",
    ifsc: "YESB0GCUB01",
    micr: "520649002",
  },
  {
    name: "Patamata Branch",
    address: "Door No. 68-4-13, Gogineni Complex, N.S.M. School Road, Patamata, Vijayawada - 520 010",
    phone: "0866-2477488",
    city: "Vijayawada",
    ifsc: "YESB0GCUB02",
    micr: "520649003",
  },
  {
    name: "Vuyyuru Branch",
    address: "Door No.8-38/A, Vijayawada-Machilipatnam Main Road, Vuyyuru, Krishna Dist",
    phone: "08676 235379",
    city: "Vuyyuru",
    ifsc: "YESB0GCUB03",
    micr: "520649642",
  },
  {
    name: "Azitsinghnagar Branch",
    address: "D.No.43-107-9, Nuziveedu Road, Azit Singh Nagar, Vijayawada - 520 015, Krishna District",
    phone: "0866-2401388",
    city: "Vijayawada",
    ifsc: "YESB0GCUB04",
    micr: "520649004",
  },
  {
    name: "Bhavanipuram Branch",
    address: "D No 76-10/1-4, Akula Rajeswara Rao Street, Bhavanipuram, Vijayawada - 520 012",
    phone: "0866-2411555",
    city: "Vijayawada",
    ifsc: "YESB0GCUB05",
    micr: "520649005",
  },
  {
    name: "Hanuman Junction Branch",
    address: "Door No.8-129/1, Near Honda Showroom, Vijayawada Road, Bapulapadu Grama Panchayat, Hanuman Junction - 521 105",
    phone: "08656-242525",
    city: "Hanuman Junction",
    ifsc: "YESB0GCUB06",
    micr: "520649006",
  },
  {
    name: "Mylavaram Branch",
    address: "D No. 11-10/A, Ground Floor, Vijayawada Road, Mylavaram - 521 230",
    phone: "08659-223393",
    city: "Mylavaram",
    ifsc: "YESB0GCUB07",
    micr: "520649582",
  },
  {
    name: "Nuzividu Branch",
    address: "D No 25-207/2, Near Satyanarayana Theatre, Nuzividu - 521 201",
    phone: "08656-235305",
    city: "Nuzividu",
    ifsc: "YESB0GCUB08",
    micr: "520649742",
  },
  {
    name: "Ramavarappadu Branch",
    address: "Door No.3-11/1, Ground Floor, Rajula Bazar, Ramavarappadu, Vijayawada - 521 108",
    phone: "0866-2843338",
    city: "Vijayawada",
    ifsc: "YESB0GCUB09",
    micr: "520649006",
  },
  {
    name: "One Town - Kothapet Branch",
    address: "Door No.9-60-89, Ganapathi Rao Street, Kothapet, Vijayawada - 520 001",
    phone: "0866-2563338",
    city: "Vijayawada",
    ifsc: "YESB0GCUB10",
    micr: "520649008",
  },
  {
    name: "Satyanarayanapuram Branch",
    address: "Door No.23-7-12, Ground Floor, Giri Street, Satyanarayanapuram, Vijayawada - 520 011",
    phone: "0866-2535339",
    city: "Vijayawada",
    ifsc: "YESB0GCUB11",
    micr: "520649009",
  },
  {
    name: "Guntur Branch",
    address: "Door No.6-3-22, Arundelpet 3/2, Guntur - 522 002, Guntur District",
    phone: "0863-2227900",
    city: "Guntur",
    ifsc: "YESB0GCUB12",
    micr: "520649010",
  },
  {
    name: "Gajuwaka Branch",
    address: "Door No.14-36-11/2, K L Rao Nagar, B C Road, Peda Gantyada, New Gajuwaka, Visakhapatnam - 530 026",
    phone: "0891 2565656",
    city: "Visakhapatnam",
    ifsc: "YESB0GCUB13",
    micr: "530649002",
  },
];

async function seed() {
  try {
    await mongoose.connection.asPromise();

    // The public list sorts by createdAt descending, so stagger the
    // timestamps to keep the branches in the order listed above.
    const now = Date.now();
    for (const [index, branch] of branches.entries()) {
      await Branch.updateOne(
        { ifsc: branch.ifsc },
        {
          $set: { ...branch, mail, workingDays, timings, status: "Active", updatedAt: new Date() },
          $setOnInsert: { createdAt: new Date(now - index * 1000) },
        },
        { upsert: true, timestamps: false }
      );
    }
    console.log(`Successfully seeded ${branches.length} branches.`);
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    mongoose.connection.close();
    process.exit();
  }
}

seed();
