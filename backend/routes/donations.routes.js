const express = require("express");
const donationsController = require("../controllers/donations.controller");
const authMiddleware = require("../middleware/auth.middleware");
const requireRole = require("../middleware/role.middleware");
const upload = require("../middleware/upload.middleware");

const router = express.Router();

// Authenticated users see only their own donations; admins see all
router.get("/", authMiddleware, donationsController.listDonations);
router.post(
  "/",
  authMiddleware,
  upload.single("imageFile"),
  donationsController.createDonation,
);
router.patch(
  "/:id/approve",
  authMiddleware,
  requireRole("admin"),
  donationsController.approveDonation,
);
router.patch(
  "/:id/reject",
  authMiddleware,
  requireRole("admin"),
  donationsController.rejectDonation,
);

module.exports = router;
