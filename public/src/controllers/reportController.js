const mongoose = require("mongoose");

const Report = require("../models/Report");
const Question = require("../models/Question");
const Answer = require("../models/Answer");
const Comment = require("../models/Comment");

// ======================================
// CREATE REPORT
// ======================================

const createReport = async (req, res) => {
    try {
        const { targetType, targetId, reason, details } = req.body;

        const allowedTypes = ["Question", "Answer", "Comment"];

        if (!allowedTypes.includes(targetType)) {
            return res.status(400).json({
                message: "Invalid report target type."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(targetId)) {
            return res.status(400).json({
                message: "Invalid target ID."
            });
        }

        if (!reason) {
            return res.status(400).json({
                message: "Please provide a report reason."
            });
        }

        // Find the reported content
        let target;

        if (targetType === "Question") {
            target = await Question.findById(targetId);
        } else if (targetType === "Answer") {
            target = await Answer.findById(targetId);
        } else {
            target = await Comment.findById(targetId);
        }

        if (!target || target.status !== "active") {
            return res.status(404).json({
                message: "Reported content not found or unavailable."
            });
        }

        const report = await Report.create({
            reporter: req.user.id || req.user._id,
            targetType,
            targetId,
            reason,
            details
        });

        res.status(201).json({
            message: "Report submitted successfully.",
            report
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// ======================================
// GET ALL REPORTS
// MODERATOR / ADMIN ONLY
// ======================================

const getReports = async (req, res) => {
    try {
        const reports = await Report.find()
            .populate("reporter", "fullName email")
            .populate("reviewedBy", "fullName")
            .sort({ createdAt: -1 });

        res.status(200).json(reports);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// ======================================
// REVIEW REPORT
// MODERATOR / ADMIN ONLY
// ======================================

const reviewReport = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["reviewed", "dismissed"].includes(status)) {
            return res.status(400).json({
                message: "Status must be reviewed or dismissed."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid report ID."
            });
        }

        const report = await Report.findById(req.params.id);

        if (!report) {
            return res.status(404).json({
                message: "Report not found."
            });
        }

        report.status = status;
        report.reviewedBy = req.user.id || req.user._id;
        report.reviewedAt = new Date();

        await report.save();

        res.status(200).json({
            message: "Report reviewed successfully.",
            report
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createReport,
    getReports,
    reviewReport
};