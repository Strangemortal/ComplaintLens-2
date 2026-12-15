const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
            minlength: 3,
            maxlength: 150
        },
        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true,
            minlength: 10
        },
        category: {
            type: String,
            required: [true, "Category is required"],
            trim: true,
            default: "General"
        },
        severity: {
            type: String,
            enum: ["low", "medium", "high", "critical"],
            default: "medium"
        },
        priority: {
            type: String,
            enum: ["low", "medium", "high", "urgent"],
            default: "medium"
        },
        status: {
            type: String,
            enum: ["submitted", "under_review", "in_progress", "resolved", "rejected"],
            default: "submitted"
        },
        submittedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        aiAssessment: {
            suggestedCategory: { type: String, default: null },
            suggestedSeverity: { type: String, default: null },
            suggestedPriority: { type: String, default: null },
            recommendedActions: { type: [String], default: [] },
            summary: { type: String, default: null },
            assessedAt: { type: Date, default: null }
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Complaint", complaintSchema);
