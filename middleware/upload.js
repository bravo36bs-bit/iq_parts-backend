const multer = require("multer");
const path = require("path");
const fs = require("fs");

// تأكد المجلد موجود
const uploadPath = "uploads";

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath);
}

// التخزين
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + path.extname(file.originalname);

    cb(null, uniqueName);
  },
});

// السماح فقط للصور
const fileFilter = (req, file, cb) => {

  // اسم الملف
  const extname = path.extname(
    file.originalname
  ).toLowerCase();

  // الامتدادات المسموحة
  const allowedExt =
    [".png", ".jpg", ".jpeg", ".webp"];

  if (allowedExt.includes(extname)) {

    cb(null, true);

  } else {

    cb(new Error("Images only"));
  }
};
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

module.exports = upload;