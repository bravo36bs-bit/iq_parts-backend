const Item = require("../models/Item");
const User = require("../models/User");
const path = require("path");
const fs = require("fs");

// ==========================
// GET ALL ITEMS
// ==========================

exports.getItems = async (req, res) => {
  try {

    const items = await Item.findAll({
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: User,
          as: "seller",
          attributes: ["id", "name", "role"],
        },
      ],
    });

    res.status(200).json({
      success: true,
      items,
    });

  } catch (err) {
    console.error("❌ getItems error:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================
// CREATE ITEM
// ==========================

exports.createItem = async (req, res) => {
  try {

    const { title, price, code, condition, brand, model, governorate } = req.body;

    // validation
    if (!title || !price || !brand || !model || !governorate) {
      return res.status(400).json({
        success: false,
        message: "يرجى ملء جميع الحقول المطلوبة",
      });
    }

    // صورة القطعة (اختياري)
    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const item = await Item.create({
      title,
      price,
      code: code || null,
      condition: condition || "جديد",
      brand,
      model,
      governorate,
      image: imageUrl,
      userId: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "تم نشر القطعة بنجاح",
      item,
    });

  } catch (err) {
    console.error("❌ createItem error:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================
// GET SINGLE ITEM
// ==========================

exports.getItem = async (req, res) => {
  try {

    const item = await Item.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "seller",
          attributes: ["id", "name", "role"],
        },
      ],
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "القطعة غير موجودة",
      });
    }

    res.status(200).json({ success: true, item });

  } catch (err) {
    console.error("❌ getItem error:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================
// DELETE ITEM
// ==========================

exports.deleteItem = async (req, res) => {
  try {

    const item = await Item.findByPk(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "القطعة غير موجودة",
      });
    }

    // تأكد إن صاحب القطعة هو اللي يحذفها
    if (item.userId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "ما عندك صلاحية حذف هذه القطعة",
      });
    }

    // احذف الصورة من السيرفر لو موجودة
    if (item.image) {
      const imagePath = path.join(__dirname, "..", item.image);
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }

    await item.destroy();

    res.status(200).json({
      success: true,
      message: "تم حذف القطعة بنجاح",
    });

  } catch (err) {
    console.error("❌ deleteItem error:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
