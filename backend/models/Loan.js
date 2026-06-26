const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema(
  {
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LoanCategory",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    hero: {
      image: {
        type: String, // Cloudinary URL
        required: true,
      },
      heading: {
        type: String,
        required: true,
      },
      description: {
        type: String,
        required: true,
      },
    },
    highlights: {
      loanAmount: {
        type: String,
        required: true,
      },
      interestRate: {
        type: String,
        required: true,
      },
      repaymentPeriod: {
        type: String,
        required: true,
      },
    },
    description: {
      type: String, // Rich Text Editor HTML content
      required: true,
    },
    eligibility: {
      type: [String],
      default: [],
    },
    documents: {
      type: [String],
      default: [],
    },
    features: {
      type: [String],
      default: [],
    },
    terms: {
      type: [String],
      default: [],
    },
    faqs: [
      {
        question: {
          type: String,
          required: true,
        },
        answer: {
          type: String,
          required: true,
        },
      },
    ],
    cta: {
      heading: {
        type: String,
        default: "Need Assistance?",
      },
      description: {
        type: String,
        default: "Apply now or contact us for more information.",
      },
      buttonText: {
        type: String,
        default: "Apply Now",
      },
      buttonLink: {
        type: String,
        default: "/contact",
      },
    },
    seo: {
      metaTitle: {
        type: String,
      },
      metaDescription: {
        type: String,
      },
      keywords: {
        type: String,
      },
      ogImage: {
        type: String,
      },
      slug: {
        type: String,
      },
      canonicalUrl: {
        type: String,
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Loan", loanSchema);
