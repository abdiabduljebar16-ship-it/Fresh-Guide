const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
    {
        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        },

        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        question: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Question"
        },

        answer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Answer"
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

const Comment = mongoose.model("Comment", commentSchema);

module.exports = Comment;