const Comment = require("../models/Comment");
const Question = require("../models/Question");
const Answer = require("../models/Answer");

// ======================================
// GET COMMENTS FOR A QUESTION
// ======================================

const getComments = async (req, res) => {
    try {
        const { questionId } = req.params;

        const comments = await Comment.find({
            question: questionId,
            status: "active"
        })
            .populate("author", "fullName role")
            .sort({ createdAt: -1 });

        res.status(200).json(comments);

    } catch (error) {
        res.status(500).json({
            message: "Failed to get comments",
            error: error.message
        });
    }
};

// ======================================
// GET COMMENTS FOR AN ANSWER
// ======================================

const getAnswerComments = async (req, res) => {
    try {
        const { answerId } = req.params;

        const answer = await Answer.findById(answerId);

        if (!answer || answer.status !== "active") {
            return res.status(404).json({
                message: "Answer not found"
            });
        }

        const comments = await Comment.find({
            answer: answerId,
            status: "active"
        })
            .populate("author", "fullName role")
            .sort({ createdAt: -1 });

        res.status(200).json(comments);

    } catch (error) {
        res.status(500).json({
            message: "Failed to get answer comments",
            error: error.message
        });
    }
};

// ======================================
// CREATE COMMENT
// ======================================

const createComment = async (req, res) => {
    try {
        const { question, answer, content } = req.body;

        if ((!question && !answer) || (question && answer)) {
            return res.status(400).json({
                message: "Provide either a question ID or an answer ID."
            });
        }

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: "Comment content is required."
            });
        }

        if (question) {
            const questionExists = await Question.findOne({
                _id: question,
                status: "active"
            });

            if (!questionExists) {
                return res.status(404).json({
                    message: "Question not found."
                });
            }
        }

        if (answer) {
            const answerExists = await Answer.findOne({
                _id: answer,
                status: "active"
            });

            if (!answerExists) {
                return res.status(404).json({
                    message: "Answer not found."
                });
            }
        }

        const newComment = await Comment.create({
            author: req.user.id,
            question: question || undefined,
            answer: answer || undefined,
            content: content.trim()
        });

        const savedComment = await Comment.findById(newComment._id)
            .populate("author", "fullName role");

        res.status(201).json({
            message: "Comment created successfully.",
            comment: savedComment
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to create comment.",
            error: error.message
        });
    }
};

// ======================================
// DELETE COMMENT
// ======================================

const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found."
            });
        }

        if (
            comment.author.toString() !== req.user.id &&
            !["admin", "moderator"].includes(req.user.role)
        ) {
            return res.status(403).json({
                message: "You are not allowed to delete this comment."
            });
        }

        await comment.deleteOne();

        res.status(200).json({
            message: "Comment deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete comment.",
            error: error.message
        });
    }
};

// ======================================
// HIDE COMMENT
// ======================================

const hideComment = async (req, res) => {
    try {
        const comment = await Comment.findByIdAndUpdate(
            req.params.id,
            { status: "hidden" },
            { new: true }
        );

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found."
            });
        }

        res.status(200).json({
            message: "Comment hidden successfully.",
            comment
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to hide comment.",
            error: error.message
        });
    }
};

// ======================================
// RESTORE COMMENT
// ======================================

const restoreComment = async (req, res) => {
    try {
        const comment = await Comment.findByIdAndUpdate(
            req.params.id,
            { status: "active" },
            { new: true }
        );

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found."
            });
        }

        res.status(200).json({
            message: "Comment restored successfully.",
            comment
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to restore comment.",
            error: error.message
        });
    }
};

// ======================================
// EXPORT FUNCTIONS
// ======================================

module.exports = {
    getComments,
    getAnswerComments,
    createComment,
    deleteComment,
    hideComment,
    restoreComment
};