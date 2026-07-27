const express = require("express");
const dashboardController = require("../controllers/dashboard.controller");
const authMiddleware = require("../middleware/auth.middleware");
const requireRole = require("../middleware/role.middleware");

const router = express.Router();

// Public stats — for homepage (no auth required)
router.get("/public-stats", dashboardController.getPublicStats);

// Admin-only full stats
router.get(
  "/stats",
  authMiddleware,
  requireRole("admin"),
  dashboardController.getStats,
);

module.exports = router;
