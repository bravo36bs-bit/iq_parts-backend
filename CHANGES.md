# التعديلات على server.js

## 1. أضف هذين السطرين بعد authRoutes مباشرة:

```javascript
const itemRoutes = require("./routes/itemRoutes");
```

## 2. أضف هذا بعد app.use("/api/auth", authRoutes):

```javascript
app.use("/api/items", itemRoutes);
```

## 3. أضف هذا بعد app.use(express.urlencoded):

```javascript
// Serve uploaded images
app.use("/uploads", express.static("uploads"));
```

## 4. شغّل هذا بالـ terminal لتثبيت multer:

```bash
npm install multer
```

## 5. أنشئ مجلد uploads بجانب server.js:

```bash
mkdir uploads
```

## 6. في server.js، غيّر السطر هذا:

```javascript
return sequelize.sync({ alter: false });
```

### إلى:

```javascript
return sequelize.sync({ alter: true }); // يضيف جدول Items تلقائياً
```

## بعد كل هذا أعد تشغيل السيرفر:

```bash
node server.js
```
