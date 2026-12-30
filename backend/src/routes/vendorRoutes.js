
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const validateVendor = require("../validators/vendorValidator");
const updateVendorValidator = require("../validators/updateVendorValidator");

const {
  createVendor,
  getAllVendors,
  getVendorById,
  updateVendor,
  deactivateVendor,
  reactivateVendor
} = require("../controllers/vendorController");

// Authentication and admin authorization
router.use(authMiddleware);
router.use(authorizeRoles("admin"));

// Create vendor
router.post("/", validateVendor, createVendor);

// Get all vendors
router.get("/", getAllVendors);

// Get vendor by ID
router.get("/:id", getVendorById);

// Update vendor
router.put("/:id", updateVendorValidator, updateVendor);

// Deactivate vendor
router.patch("/:id/deactivate", deactivateVendor);

// Reactivate vendor
router.patch("/:id/reactivate", reactivateVendor);

module.exports = router;
