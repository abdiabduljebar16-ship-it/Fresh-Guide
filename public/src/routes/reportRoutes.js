const express = require("express");
const router = express.Router();

const {
    createReport,
    getReports,
    reviewReport
} = require("../controllers/reportController");

const { protect } = require("../middleware/authMiddleware");

const {
    authorizeRoles
} = require("../middleware/roleMiddleware");

// Students can submit reports
router.post("/", protect, createReport);

// Moderators and admins can view reports
router.get(
    "/",
    protect,
    authorizeRoles("moderator", "admin"),
    getReports
);

// Moderators and admins can review reports
router.patch(
    "/:id",
    protect,
    authorizeRoles("moderator", "admin"),
    reviewReport
);

module.exports = router;