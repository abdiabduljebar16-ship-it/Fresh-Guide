const mongoose = require("mongoose");
const Answer = require("../models/Answer");
const Question = require("../models/Question");

// ======================================
// GET ANSWERS FOR A QUESTION
// ======================================

const getAnswers = async (req, res) => {
    try {
        const { questionId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(questionId)) {
            return res.status(400).json({
                message: "Invalid question ID."
            });
        }

        const question = await Question.findById(questionId);

        if (!question) {
            return res.status(404).json({
                message: "Question not found."
            });
        }

        const answers = await Answer.find({
            question: questionId,
            status: "active"
        })
            .populate("author", "fullName role")
            .sort({ createdAt: -1 });

        res.status(200).json(answers);

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve answers."
        });
    }
};

// ======================================
// CREATE AN ANSWER
// ======================================

const createAnswer = async (req, res) => {
    try {
        const { questionId } = req.params;
        const { content } = req.body;

        if (!mongoose.Types.ObjectId.isValid(questionId)) {
            return res.status(400).json({
                message: "Invalid question ID."
            });
        }

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: "Answer content is required."
            });
        }

        const question = await Question.findOne({
            _id: questionId,
            status: "active"
        });

        if (!question) {
            return res.status(404).json({
                message: "Question not found or unavailable."
            });
        }

        const answer = await Answer.create({
            question: question._id,
            author: req.user.id,
            content: content.trim()
        });

        res.status(201).json({
            message: "Answer submitted successfully!",
            answer
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to submit answer."
        });
    }
};

// ======================================
// DELETE AN ANSWER
// ======================================

const deleteAnswer = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid answer ID."
            });
        }

        const answer = await Answer.findById(id);

        if (!answer) {
            return res.status(404).json({
                message: "Answer not found."
            });
        }

        const isOwner = answer.author.toString() === req.user.id;

        const isModerator = ["admin", "moderator"].includes(
            req.user.role
        );

        if (!isOwner && !isModerator) {
            return res.status(403).json({
                message: "You cannot delete this answer."
            });
        }

        await answer.deleteOne();

        res.status(200).json({
            message: "Answer deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete answer."
        });
    }
};

// ======================================
// MODERATION: HIDE ANSWER
// ======================================

const hideAnswer = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid answer ID."
            });
        }

        const answer = await Answer.findById(id);

        if (!answer) {
            return res.status(404).json({
                message: "Answer not found."
            });
        }

        answer.status = "hidden";
        await answer.save();

        res.status(200).json({
            message: "Answer hidden successfully."
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// ======================================
// MODERATION: RESTORE ANSWER
// ======================================

const restoreAnswer = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid answer ID."
            });
        }

        const answer = await Answer.findById(id);

        if (!answer) {
            return res.status(404).json({
                message: "Answer not found."
            });
        }

        answer.status = "active";
        await answer.save();

        res.status(200).json({
            message: "Answer restored successfully."
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// ======================================
// EXPORT FUNCTIONS
// ======================================

module.exports = {
    getAnswers,
    createAnswer,
    deleteAnswer,
    hideAnswer,
    restoreAnswer
};