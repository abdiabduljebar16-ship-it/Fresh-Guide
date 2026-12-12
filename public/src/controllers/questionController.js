const mongoose = require("mongoose");
const Question = require("../models/Question");

// ======================================
// GET QUESTIONS
// ======================================

const getQuestions = async (req, res) => {
    try {
        const isModerator = req.user &&
            ["moderator", "admin"].includes(req.user.role);

        const filter = isModerator
            ? {}
            : { status: "active" };

        const questions = await Question.find(filter)
            .populate("author", "fullName role")
            .sort({ createdAt: -1 });

        res.status(200).json(questions);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// ======================================
// CREATE QUESTION
// ======================================

const createQuestion = async (req, res) => {
    try {
        const { title, description, category } = req.body;

        const allowedCategories = [
            "Academic",
            "Campus Life",
            "Study Tips",
            "General"
        ];

        if (!title || !description || !category) {
            return res.status(400).json({
                message: "Please provide all required fields."
            });
        }

        if (!allowedCategories.includes(category)) {
            return res.status(400).json({
                message: "Invalid question category."
            });
        }

        const question = await Question.create({
            title: title.trim(),
            description: description.trim(),
            category,
            author: req.user.id
        });

        res.status(201).json({
            message: "Question created successfully!",
            question
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// ======================================
// DELETE QUESTION
// ======================================

const deleteQuestion = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid question ID."
            });
        }

        const question = await Question.findById(req.params.id);

        if (!question) {
            return res.status(404).json({
                message: "Question not found."
            });
        }

        if (
            question.author.toString() !== req.user.id &&
            !["admin", "moderator"].includes(req.user.role)
        ) {
            return res.status(403).json({
                message: "You cannot delete this question."
            });
        }

        await question.deleteOne();

        res.status(200).json({
            message: "Question deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// ======================================
// HIDE QUESTION
// ======================================

const hideQuestion = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid question ID."
            });
        }

        const question = await Question.findById(req.params.id);

        if (!question) {
            return res.status(404).json({
                message: "Question not found."
            });
        }

        question.status = "hidden";
        await question.save();

        res.status(200).json({
            message: "Question hidden successfully."
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// ======================================
// RESTORE QUESTION
// ======================================

const restoreQuestion = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid question ID."
            });
        }

        const question = await Question.findById(req.params.id);

        if (!question) {
            return res.status(404).json({
                message: "Question not found."
            });
        }

        question.status = "active";
        await question.save();

        res.status(200).json({
            message: "Question restored successfully."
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
    getQuestions,
    createQuestion,
    deleteQuestion,
    hideQuestion,
    restoreQuestion
};