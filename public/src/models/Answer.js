const mongoose = require("mongoose");

const answerSchema = new mongoose.Schema(
    {
        question: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Question",
            required: true
        },

        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 3000
        },

        status: {
            type: String,
            enum: ["active", "hidden"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

const Answer = mongoose.model("Answer", answerSchema);

module.exports = Answer;