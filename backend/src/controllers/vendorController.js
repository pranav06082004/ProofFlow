
const mongoose = require("mongoose");
const Vendor = require("../models/Vendor");

// Create a new vendor
const createVendor = async (req, res) => {
  try {
    const {
      companyName,
      contactPerson,
      email,
      phone,
      category,
      address
    } = req.body;

    if (
      !companyName?.trim() ||
      !contactPerson?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !category?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required vendor details"
      });
    }

    if (req.user?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only administrators can create vendors"
      });
    }

    const vendor = await Vendor.create({
      companyName,
      contactPerson,
      email,
      phone,
      category,
      address: address || "",
      createdBy: req.user.id
    });

    return res.status(201).json({
      success: true,
      message: "Vendor created successfully",
      vendor
    });

  } catch (error) {
    console.error("Create vendor error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create vendor"
    });
  }
};


// Get all vendors
const getAllVendors = async (req, res) => {
  try {
    const {
      search = "",
      status,
      includeInactive = "false",
      page = 1,
      limit = 10
    } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);

    const pageLimit = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const filter = {};

    // Status filtering
    if (status) {
      const allowedStatuses = ["active", "pending", "inactive"];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid vendor status"
        });
      }

      filter.status = status;

    } else if (includeInactive !== "true") {
      filter.status = { $ne: "inactive" };
    }

    // Search filtering
    if (search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { companyName: { $regex: escapedSearch, $options: "i" } },
        { contactPerson: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } }
      ];
    }

    const totalVendors = await Vendor.countDocuments(filter);

    const vendors = await Vendor.find(filter)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit);

    return res.status(200).json({
      success: true,
      count: vendors.length,
      totalVendors,
      currentPage,
      totalPages: Math.ceil(totalVendors / pageLimit),
      vendors
    });

  } catch (error) {
    console.error("Get vendors error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch vendors"
    });
  }
};


// Get vendor by ID
const getVendorById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID"
      });
    }

    const vendor = await Vendor.findById(id)
      .populate("createdBy", "name email");

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found"
      });
    }

    return res.status(200).json({
      success: true,
      vendor
    });

  } catch (error) {
    console.error("Get vendor by ID error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch vendor"
    });
  }
};


// Update vendor details
const updateVendor = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID"
      });
    }

    const updates = {};

    const allowedFields = [
      "companyName",
      "contactPerson",
      "email",
      "phone",
      "category",
      "address",
      "status"
    ];

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    });

    const vendor = await Vendor.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    ).populate("createdBy", "name email");

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor updated successfully",
      vendor
    });

  } catch (error) {
    console.error("Update vendor error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update vendor"
    });
  }
};


// Deactivate vendor
const deactivateVendor = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID"
      });
    }

    const vendor = await Vendor.findByIdAndUpdate(
      id,
      { $set: { status: "inactive" } },
      { new: true, runValidators: true }
    );

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor deactivated successfully",
      vendor
    });

  } catch (error) {
    console.error("Deactivate vendor error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate vendor"
    });
  }
};


// Reactivate vendor
const reactivateVendor = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID"
      });
    }

    const vendor = await Vendor.findByIdAndUpdate(
      id,
      { $set: { status: "active" } },
      { new: true, runValidators: true }
    );

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor reactivated successfully",
      vendor
    });

  } catch (error) {
    console.error("Reactivate vendor error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to reactivate vendor"
    });
  }
};


module.exports = {
  createVendor,
  getAllVendors,
  getVendorById,
  updateVendor,
  deactivateVendor,
  reactivateVendor
};
