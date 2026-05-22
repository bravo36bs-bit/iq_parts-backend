const express = require("express");
const router = express.Router();

const path = require("path");
const verifyToken = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const {
  getItems,
  createItem,
  getItem,
  deleteItem,
} = require("../controllers/itemController");

// ==========================
// MULTER - رفع الصور
// ==========================


console.log(upload);
console.log(createItem);
console.log(verifyToken);
// ==========================
// ROUTES
// ==========================

// GET /api/items - جلب كل القطع (عام)
router.get("/", getItems);

// GET /api/items/:id - جلب قطعة واحدة (عام)
router.get("/:id", getItem);

// POST /api/items - نشر قطعة (يحتاج لوجن)
router.post("/", verifyToken, upload.single("image"), createItem);

// DELETE /api/items/:id - حذف قطعة (يحتاج لوجن)
router.delete("/:id", verifyToken, deleteItem);

module.exports = router;
