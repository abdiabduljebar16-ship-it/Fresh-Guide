const express = require("express");
const router = express.Router();

const {
    getAnswers,
    createAnswer,
    deleteAnswer,
    hideAnswer,
    restoreAnswer
} = require("../controllers/answerController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Get answers
router.get("/question/:questionId", getAnswers);

// Create answer
router.post("/question/:questionId", protect, createAnswer);

// Delete answer
router.delete("/:id", protect, deleteAnswer);

// Hide answer
router.patch(
    "/:id/hide",
    protect,
    authorizeRoles("moderator", "admin"),
    hideAnswer
);

// Restore answer
router.patch(
    "/:id/restore",
    protect,
    authorizeRoles("moderator", "admin"),
    restoreAnswer
);

module.exports = router;