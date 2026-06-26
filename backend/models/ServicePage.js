const mongoose = require("mongoose");

const servicePageSchema = new mongoose.Schema(
  {
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceCategory",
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
    description: {
      type: String, // Rich Text HTML
      required: true,
    },
    features: {
      type: [String],
      default: [],
    },
    requirements: {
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

module.exports = mongoose.model("ServicePage", servicePageSchema);
