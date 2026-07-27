const express = require("express");
const booksController = require("../controllers/books.controller");
const authMiddleware = require("../middleware/auth.middleware");
const requireRole = require("../middleware/role.middleware");
const upload = require("../middleware/upload.middleware");

const router = express.Router();

// Public routes
router.get("/", booksController.listBooks);
router.get("/:id", booksController.getBook);

// Admin-only routes — multer handles optional image upload (field name: "image")
router.post(
  "/",
  authMiddleware,
  requireRole("admin"),
  upload.single("image"),
  booksController.createBook,
);
router.put(
  "/:id",
  authMiddleware,
  requireRole("admin"),
  upload.single("image"),
  booksController.updateBook,
);
router.delete(
  "/:id",
  authMiddleware,
  requireRole("admin"),
  booksController.deleteBook,
);

module.exports = router;
