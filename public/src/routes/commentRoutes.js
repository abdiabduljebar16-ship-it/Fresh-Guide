const express = require("express");
const router = express.Router();

// Import comment controller functions
const {
    getComments,
    getAnswerComments,
    createComment,
    deleteComment,
    hideComment,
    restoreComment
} = require("../controllers/commentController");

// Import authentication middleware
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");


// ======================================
// GET COMMENTS FOR A QUESTION
// ======================================

router.get("/question/:questionId", getComments);


// ======================================
// GET COMMENTS FOR AN ANSWER
// ======================================

router.get("/answer/:answerId", getAnswerComments);


// ======================================
// CREATE A COMMENT
// ======================================

router.post("/", protect, createComment);


// ======================================
// DELETE A COMMENT
// ======================================

router.delete("/:id", protect, deleteComment);


// ======================================
// MODERATION: HIDE COMMENT
// ======================================

router.patch(
    "/:id/hide",
    protect,
    authorizeRoles("moderator", "admin"),
    hideComment
);


// ======================================
// MODERATION: RESTORE COMMENT
// ======================================

router.patch(
    "/:id/restore",
    protect,
    authorizeRoles("moderator", "admin"),
    restoreComment
);


// ======================================
// EXPORT ROUTER
// ======================================

module.exports = router;