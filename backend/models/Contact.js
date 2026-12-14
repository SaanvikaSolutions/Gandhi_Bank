const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            trim: true,
        },
        phone: {
            type: String,
            required: true,
            trim: true,
        },
        requestType: {
            type: String,
            enum: ["General Enquiry", "Fraud Complaint", "Lodge a Complaint", "Feedback"],
            default: "General Enquiry",
        },
        subject: {
            type: String,
            required: true,
            trim: true,
        },
        message: {
            type: String,
            required: true,
            trim: true,
        },
        status: {
            type: String,
            enum: ["Pending", "Completed"],
            default: "Pending"
        },
        internalNote: { type: String, default: "", maxlength: 1000 },
        lastHandledAt: Date,
        lastHandledBy: String,
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Contact", contactSchema);
