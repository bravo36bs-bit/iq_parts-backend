require("dotenv").config();

const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const path = require("path");
const sequelize = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const itemRoutes = require("./routes/itemRoutes");
const app = express();
const adminRoutes =
require("./routes/adminRoutes");


app.set("trust proxy", 1);


// ==========================
// SECURITY
// ==========================

// Rate Limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many requests, try again later",
  },
});

app.use(limiter);





// ==========================
// CORS
// ==========================

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);





// ==========================
// MIDDLEWARES
// ==========================

// Parse JSON
app.use(express.json());

// Parse form-urlencoded
app.use(express.urlencoded({ extended: true }));
app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);




// ==========================
// ROUTES
// ==========================

app.use("/api/auth", authRoutes);
app.use("/api", authRoutes);

app.use("/api/items", itemRoutes);

app.use(
  "/api/admin",
  adminRoutes
);



// ==========================
// HEALTH CHECK
// ==========================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "IQ PARTS API Running 🚀",
  });
});





// ==========================
// 404 HANDLER
// ==========================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});





// ==========================
// GLOBAL ERROR HANDLER
// ==========================

app.use((err, req, res, next) => {
  console.error("❌ SERVER ERROR:");
  console.error(err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
});





// ==========================
// DATABASE CONNECTION
// ==========================

sequelize
  .authenticate()
  .then(() => {
    console.log("✅ MySQL Connected");

    return sequelize.sync({ alter: true });
  })
  .then(() => {
    console.log("✅ Database Synced");
  })
  .catch((err) => {
    console.log("❌ DATABASE ERROR:");
    console.log(err);
  });





// ==========================
// START SERVER
// ==========================

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});