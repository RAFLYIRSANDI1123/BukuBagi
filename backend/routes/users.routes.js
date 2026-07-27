const express = require("express");
const usersController = require("../controllers/users.controller");
const authMiddleware = require("../middleware/auth.middleware");
const requireRole = require("../middleware/role.middleware");

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  requireRole("admin"),
  usersController.listUsers,
);
router.put(
  "/:id",
  authMiddleware,
  requireRole("admin"),
  usersController.updateUser,
);
router.delete(
  "/:id",
  authMiddleware,
  requireRole("admin"),
  usersController.deleteUser,
);

module.exports = router;
