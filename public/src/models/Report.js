const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
    {
        reporter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        targetType: {
            type: String,
            enum: ["Question", "Answer", "Comment"],
            required: true
        },

        targetId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        reason: {
            type: String,
            enum: [
                "Spam",
                "Harassment",
                "False Information",
                "Inappropriate Content",
                "Other"
            ],
            required: true
        },

        details: {
            type: String,
            trim: true,
            maxlength: 1000
        },

        status: {
            type: String,
            enum: ["pending", "reviewed", "dismissed"],
            default: "pending"
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        reviewedAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

const Report = mongoose.model("Report", reportSchema);

module.exports = Report;