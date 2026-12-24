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
            required() { return this.requestType !== "Product Enquiry"; },
            trim: true,
        },
        phone: {
            type: String,
            required: true,
            trim: true,
        },
        requestType: {
            type: String,
            enum: ["General Enquiry", "Fraud Complaint", "Lodge a Complaint", "Feedback", "Product Enquiry"],
            default: "General Enquiry",
        },
        product: {
            title: String,
            amount: Number,
            branch: { type: mongoose.Schema.Types.ObjectId, ref: "Branch" },
            branchName: String,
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
