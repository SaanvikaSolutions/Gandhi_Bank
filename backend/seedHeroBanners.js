const mongoose = require("mongoose");
const dotenv = require("dotenv");
const HeroBanner = require("./models/HeroBanner");

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB for seeding..."))
  .catch(err => {
    console.error("DB connection error:", err);
    process.exit(1);
  });

const sampleSlides = [
  {
    badge: "SAVINGS & DEPOSITS",
    title: "Secure Your Future with High-Interest Savings",
    subtitle: "Grow your wealth systematically with competitive interest rates on deposits and seamless banking experience.",
    desktopImage: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=1920&q=80",
    overlayColor: "Blue",
    overlayOpacity: 50,
    textAlignment: "Left",
    displayOrder: 1,
    autoSlideEnabled: true,
    autoSlideDuration: 5000,
    isActive: true,
    buttons: [
      {
        text: "Open Savings Account",
        link: "/deposits/savings-account",
        style: "Primary",
        openInNewTab: false
      },
      {
        text: "View Interest Rates",
        link: "/deposits/interest-rates",
        style: "Outline",
        openInNewTab: false
      }
    ]
  },
  {
    badge: "HOME LOANS",
    title: "Your Dream Home is Now Within Reach",
    subtitle: "Avail Home Construction and Renovation loans at attractive interest rates starting from 8.5% p.a. with minimal documentation.",
    desktopImage: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1920&q=80",
    overlayColor: "Black",
    overlayOpacity: 60,
    textAlignment: "Center",
    displayOrder: 2,
    autoSlideEnabled: true,
    autoSlideDuration: 6000,
    isActive: true,
    buttons: [
      {
        text: "Calculate EMI",
        link: "/loans/loan-calculator",
        style: "Primary",
        openInNewTab: false
      },
      {
        text: "Apply Now",
        link: "/loans/home-loan",
        style: "Secondary",
        openInNewTab: false
      }
    ]
  },
  {
    badge: "GOLD & PERSONAL LOANS",
    title: "Instant Liquidity Against Your Valuables",
    subtitle: "Get immediate funding with low-interest gold loans. Quick disbursement and flexible repayment options.",
    desktopImage: "https://images.unsplash.com/photo-1610375228911-c4bb02f38e76?auto=format&fit=crop&w=1920&q=80",
    overlayColor: "Gold",
    overlayOpacity: 45,
    textAlignment: "Right",
    displayOrder: 3,
    autoSlideEnabled: true,
    autoSlideDuration: 7000,
    isActive: true,
    buttons: [
      {
        text: "Check Eligibility",
        link: "/loans/gold-loan",
        style: "Primary",
        openInNewTab: false
      }
    ]
  }
];

async function seed() {
  try {
    // Optional: Clear existing hero banners
    await HeroBanner.deleteMany({ title: { $in: sampleSlides.map(s => s.title) } });
    console.log("Cleared existing matching sample banners");

    const created = await HeroBanner.create(sampleSlides);
    console.log(`Successfully seeded ${created.length} hero banners.`);
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    mongoose.connection.close();
    process.exit();
  }
}

seed();
