const express = require("express");
const router = express.Router();

const {
    getQuestions,
    createQuestion,
    deleteQuestion,
    hideQuestion,
    restoreQuestion
} = require("../controllers/questionController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Public and authenticated question access
router.get("/", (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
        return protect(req, res, next);
    }

    next();
}, getQuestions);

// Logged-in users: Create questions
router.post("/", protect, createQuestion);

// Owner, moderator or admin: Delete question
router.delete("/:id", protect, deleteQuestion);

// Moderator and admin: Hide question
router.patch(
    "/:id/hide",
    protect,
    authorizeRoles("moderator", "admin"),
    hideQuestion
);

// Moderator and admin: Restore question
router.patch(
    "/:id/restore",
    protect,
    authorizeRoles("moderator", "admin"),
    restoreQuestion
);

module.exports = router;