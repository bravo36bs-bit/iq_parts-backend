const User = require("../models/User");

exports.getPendingAccounts =
async (req, res) => {

  try {

    const users =
      await User.findAll({
        where: {
          status: "pending",
        },
      });

    res.json(users);

  } catch (err) {

    res.status(500).json({
      message: "Server error",
    });
  }
};

const Brand = require("../models/Brand");

exports.addBrand = async (req, res) => {

  try {

    const { name } = req.body;

    const brand = await Brand.create({
      name,
    });

    res.status(201).json({
      success: true,
      brand,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getBrands = async (req, res) => {

  try {

    const brands =
      await Brand.findAll();

    res.json({
      success: true,
      brands,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.approveAccount =
async (req, res) => {

  try {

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

    res.json({
      message:
        "Account approved",
    });

  } catch (err) {

    res.status(500).json({
      message: "Server error",
    });
  }
};