const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const validator = require("validator");

const User = require("../models/User");

const authMiddleware = require("../middleware/authMiddleware");
const verifyToken = require("../middleware/verifyToken");

const router = express.Router();


// ===============================
// RATE LIMIT
// ===============================

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Too many attempts. Try later.",
  },
});


// ===============================
// GET CURRENT USER
// ===============================

router.get("/me", async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      user: null,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});


// ===============================
// REGISTER
// ===============================

router.post("/register", authLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // VALIDATION

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields required",
      });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password too short",
      });
    }

    // CHECK USER

    const existingUser = await User.findOne({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    // HASH PASSWORD

    const hashedPassword = await bcrypt.hash(password, 10);

    // CREATE USER

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "user",
      status: "pending",
    });

    // TOKEN

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    // RESPONSE

    res.status(201).json({
      success: true,
      message: "User registered successfully",

      token,

      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});


// ===============================
// LOGIN
// ===============================

router.post("/login", authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    // VALIDATION

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password required",
      });
    }

    // CHECK USER

    const user = await User.findOne({
      where: { email },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }

    // CHECK PASSWORD

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Wrong password",
      });
    }

    // TOKEN

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    // RESPONSE

    res.status(200).json({
      success: true,
      message: "Login successful",

      token,

      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});


// ===============================
// VERIFY TOKEN
// ===============================

router.get(
  "/verify",
  authMiddleware,
  async (req, res) => {
    try {

      const user = await User.findByPk(req.user.id);

      if (!user) {
        return res.status(401).json({
          valid: false,
        });
      }

      res.status(200).json({
        valid: true,
      });

    } catch (err) {

      console.log(err);

      res.status(500).json({
        valid: false,
      });
    }
  }
);


// ===============================
// TEST PROTECTED ROUTE
// ===============================

router.post(
  "/add-product",
  verifyToken,
  async (req, res) => {

    res.status(200).json({
      success: true,
      message: "Authorized",
    });

  }
);
router.get(
  "/pending-users",
  verifyToken,
  async (req, res) => {

    try {

      if (req.user.role !== "admin") {

        return res.status(403).json({
          message: "Unauthorized",
        });
      }

      const users = await User.findAll({

        where: {
          status: "pending",
        },

        attributes: [
          "id",
          "name",
          "phone",
          "role",
        ],
      });

      res.status(200).json({
        success: true,
        users,
      });

    } catch (err) {

      console.log(err);

      res.status(500).json({
        success: false,
      });
    }
  }
);
router.put(
  "/approve-user/:id",
  verifyToken,
  async (req, res) => {

    try {

      if (req.user.role !== "admin") {

        return res.status(403).json({
          message: "Unauthorized",
        });
      }

      const user =
        await User.findByPk(
          req.params.id
        );

      if (!user) {

        return res.status(404).json({
          message: "User not found",
        });
      }

      user.status = "active";

      await user.save();

      res.status(200).json({
        success: true,
      });

    } catch (err) {

      res.status(500).json({
        success: false,
      });
    }
  }
);
router.delete(
  "/reject-user/:id",
  verifyToken,
  async (req, res) => {

    try {

      if (req.user.role !== "admin") {

        return res.status(403).json({
          message: "Unauthorized",
        });
      }

      const user =
        await User.findByPk(
          req.params.id
        );

      if (!user) {

        return res.status(404).json({
          message: "User not found",
        });
      }

      await user.destroy();

      res.status(200).json({
        success: true,
      });

    } catch (err) {

      res.status(500).json({
        success: false,
      });
    }
  }
);

// ===============================
// EXPORT
// ===============================

module.exports = router;