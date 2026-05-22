const express = require("express");

const router = express.Router();
const verifyToken =
require("../middleware/verifyToken.js");
const {
  addBrand,
  getBrands,
} = require("../controllers/adminController");

const {
  getPendingAccounts,
  approveAccount,
} = require(
  "../controllers/adminController"
);

router.get(
  "/pending-accounts",
  getPendingAccounts
);

router.get(
  "/brands",
  getBrands
);

router.put(
  "/approve/:id",
  approveAccount
);
router.post(
  "/brands",
  verifyToken,
  addBrand
);
module.exports = router;