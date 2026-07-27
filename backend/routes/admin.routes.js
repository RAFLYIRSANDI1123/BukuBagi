const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const requireRole = require("../middleware/role.middleware");

const router = express.Router();

router.get("/health", authMiddleware, requireRole("admin"), (req, res) =>
  res.json({ ok: true }),
);

module.exports = router;
