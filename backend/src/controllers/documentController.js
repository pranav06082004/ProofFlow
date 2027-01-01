
const mongoose = require("mongoose");

const Document = require("../models/Document");
const Vendor = require("../models/Vendor");

// Calculate expiry status using UTC date boundaries.
const getExpiryStatus = (expiryDate) => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const expiry = new Date(expiryDate);
  expiry.setUTCHours(0, 0, 0, 0);

  const next30Days = new Date(today);
  next30Days.setUTCDate(next30Days.getUTCDate() + 30);

  if (expiry < today) return "expired";
  if (expiry <= next30Days) return "expiringSoon";

  return "valid";
};

// Format a document with calculated expiry status.
const formatDocument = (document) => ({
  ...document.toObject(),
  expiryStatus: getExpiryStatus(document.expiryDate)
});

// Validate a MongoDB ObjectId.
const isValidObjectId = (id) => {
  return (
    typeof id === "string" &&
    mongoose.Types.ObjectId.isValid(id)
  );
};

// Get authenticated user's ID.
const getUserId = (user) => user._id || user.id;

// Create a document record.
const createDocument = async (req, res) => {
  try {
    const {
      vendor: requestedVendor,
      title,
      documentType,
      originalFileName,
      mimeType,
      fileSize,
      issueDate,
      expiryDate
    } = req.body;

    const userId = getUserId(req.user);
    let vendorId;

    if (req.user.role === "admin") {
      vendorId = requestedVendor;
    } else if (req.user.role === "vendor") {
      vendorId = req.user.vendor;
    } else {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to create documents."
      });
    }

    if (!vendorId || !mongoose.Types.ObjectId.isValid(vendorId)) {
      return res.status(400).json({
        success: false,
        message: "A valid vendor ID is required."
      });
    }

    const existingVendor = await Vendor.findById(vendorId);

    if (!existingVendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found."
      });
    }

    if (existingVendor.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Documents cannot be uploaded for an inactive vendor."
      });
    }

    const document = await Document.create({
      vendor: vendorId,
      uploadedBy: userId,
      title,
      documentType,
      originalFileName,
      mimeType,
      fileSize,
      issueDate,
      expiryDate
    });

    await document.populate([
      { path: "vendor", select: "companyName email status" },
      { path: "uploadedBy", select: "name email" }
    ]);

    return res.status(201).json({
      success: true,
      message: "Document record created successfully.",
      document: formatDocument(document)
    });
  } catch (error) {
    console.error("Create document error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating document."
    });
  }
};

// Get all documents with filtering, expiry tracking and pagination.
const getAllDocuments = async (req, res) => {
  try {
    const {
      search,
      documentType,
      reviewStatus,
      vendor,
      expiryStatus,
      includeArchived = "false",
      page = "1",
      limit = "10"
    } = req.query;

    // Allow omitted optional filters, but reject non-string supplied values.
    const queryValues = {
      search,
      documentType,
      reviewStatus,
      vendor,
      expiryStatus
    };

    for (const [key, value] of Object.entries(queryValues)) {
      if (value !== undefined && typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `Invalid ${key} query parameter.`
        });
      }
    }

    if (
      typeof includeArchived !== "string" ||
      typeof page !== "string" ||
      typeof limit !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination or archive query parameters."
      });
    }

    // Validate archive filter.
    if (!["true", "false"].includes(includeArchived)) {
      return res.status(400).json({
        success: false,
        message: "includeArchived must be true or false."
      });
    }

    // Validate pagination.
    if (!/^\d+$/.test(page) || !/^\d+$/.test(limit)) {
      return res.status(400).json({
        success: false,
        message: "Page and limit must be positive integers."
      });
    }

    const currentPage = Number(page);
    const pageLimit = Number(limit);

    if (
      !Number.isSafeInteger(currentPage) ||
      currentPage < 1 ||
      !Number.isSafeInteger(pageLimit) ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Page must be positive and limit must be between 1 and 100."
      });
    }

    const filter = {};

    // Enforce vendor-level data isolation.
    if (req.user.role === "vendor") {
      if (!req.user.vendor) {
        return res.status(403).json({
          success: false,
          message: "Your account is not associated with a vendor."
        });
      }

      filter.vendor = req.user.vendor;
    } else if (req.user.role === "admin") {
      if (vendor) {
        if (!isValidObjectId(vendor)) {
          return res.status(400).json({
            success: false,
            message: "Invalid vendor ID."
          });
        }

        filter.vendor = vendor;
      }
    } else {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access documents."
      });
    }

    // Exclude archived documents by default.
    if (includeArchived === "false") {
      filter.isArchived = false;
    }

    const allowedDocumentTypes = [
      "business_license",
      "tax_certificate",
      "insurance",
      "nda",
      "safety_certificate",
      "other"
    ];

    if (documentType) {
      if (!allowedDocumentTypes.includes(documentType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid document type."
        });
      }

      filter.documentType = documentType;
    }

    const allowedReviewStatuses = [
      "pending",
      "approved",
      "rejected"
    ];

    if (reviewStatus) {
      if (!allowedReviewStatuses.includes(reviewStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid review status."
        });
      }

      filter.reviewStatus = reviewStatus;
    }

    // Expiry status filtering.
    if (expiryStatus) {
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      const next30Days = new Date(today);
      next30Days.setUTCDate(next30Days.getUTCDate() + 30);

      if (expiryStatus === "expired") {
        filter.expiryDate = { $lt: today };
      } else if (expiryStatus === "expiringSoon") {
        filter.expiryDate = {
          $gte: today,
          $lte: next30Days
        };
      } else if (expiryStatus === "valid") {
        filter.expiryDate = { $gt: next30Days };
      } else {
        return res.status(400).json({
          success: false,
          message: "Invalid expiry status. Use expired, expiringSoon, or valid."
        });
      }
    }

    // Search by title or original filename.
    if (search !== undefined) {
      const trimmedSearch = search.trim();

      if (trimmedSearch.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Search cannot exceed 100 characters."
        });
      }

      if (trimmedSearch) {
        const escapedSearch = trimmedSearch.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        );

        filter.$or = [
          {
            title: {
              $regex: escapedSearch,
              $options: "i"
            }
          },
          {
            originalFileName: {
              $regex: escapedSearch,
              $options: "i"
            }
          }
        ];
      }
    }

    const totalDocuments = await Document.countDocuments(filter);

    const documents = await Document.find(filter)
      .populate("vendor", "companyName email status")
      .populate("uploadedBy", "name email")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit);

    const documentsWithExpiryStatus = documents.map(formatDocument);

    return res.status(200).json({
      success: true,
      count: documentsWithExpiryStatus.length,
      totalDocuments,
      currentPage,
      totalPages: Math.ceil(totalDocuments / pageLimit),
      documents: documentsWithExpiryStatus
    });
  } catch (error) {
    console.error("Get all documents error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while retrieving documents."
    });
  }
};

// Get a document by ID.
const getDocumentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID."
      });
    }

    const document = await Document.findById(id)
      .populate("vendor", "companyName email status")
      .populate("uploadedBy", "name email")
      .populate("reviewedBy", "name email");

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found."
      });
    }

    if (req.user.role === "vendor") {
      if (
        !req.user.vendor ||
        !document.vendor ||
        document.vendor._id.toString() !== req.user.vendor.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to access this document."
        });
      }
    } else if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access documents."
      });
    }

    return res.status(200).json({
      success: true,
      document: formatDocument(document)
    });
  } catch (error) {
    console.error("Get document by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while retrieving document."
    });
  }
};

// Update document metadata.
const updateDocument = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID."
      });
    }

    const document = await Document.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found."
      });
    }

    if (req.user.role === "vendor") {
      if (
        !req.user.vendor ||
        document.vendor.toString() !== req.user.vendor.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to update this document."
        });
      }

      if (document.reviewStatus === "approved") {
        return res.status(403).json({
          success: false,
          message: "Approved documents cannot be modified by vendors."
        });
      }
    } else if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update documents."
      });
    }

    if (document.isArchived) {
      return res.status(400).json({
        success: false,
        message: "Archived documents cannot be updated."
      });
    }

    const allowedFields = [
      "title",
      "documentType",
      "issueDate",
      "expiryDate"
    ];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        document[field] = req.body[field];
      }
    }

    // Reset rejected documents when a vendor corrects metadata.
    if (
      req.user.role === "vendor" &&
      document.reviewStatus === "rejected"
    ) {
      document.reviewStatus = "pending";
      document.reviewedBy = null;
      document.reviewedAt = null;
      document.rejectionReason = "";
    }

    await document.save();

    await document.populate([
      { path: "vendor", select: "companyName email status" },
      { path: "uploadedBy", select: "name email" },
      { path: "reviewedBy", select: "name email" }
    ]);

    return res.status(200).json({
      success: true,
      message: "Document metadata updated successfully.",
      document: formatDocument(document)
    });
  } catch (error) {
    console.error("Update document error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while updating document."
    });
  }
};

// Approve or reject a document.
const reviewDocument = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only administrators can review documents."
      });
    }

    const { id } = req.params;
    const { reviewStatus, rejectionReason } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID."
      });
    }

    if (!["approved", "rejected"].includes(reviewStatus)) {
      return res.status(400).json({
        success: false,
        message: "Review status must be approved or rejected."
      });
    }

    if (
      reviewStatus === "rejected" &&
      (
        typeof rejectionReason !== "string" ||
        !rejectionReason.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "A rejection reason is required."
      });
    }

    if (
      reviewStatus === "rejected" &&
      rejectionReason.trim().length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason cannot exceed 500 characters."
      });
    }

    const document = await Document.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found."
      });
    }

    if (document.isArchived) {
      return res.status(400).json({
        success: false,
        message: "Archived documents cannot be reviewed."
      });
    }

    document.reviewStatus = reviewStatus;
    document.reviewedBy = getUserId(req.user);
    document.reviewedAt = new Date();

    document.rejectionReason =
      reviewStatus === "rejected"
        ? rejectionReason.trim()
        : "";

    await document.save();

    await document.populate([
      { path: "vendor", select: "companyName email status" },
      { path: "uploadedBy", select: "name email" },
      { path: "reviewedBy", select: "name email" }
    ]);

    return res.status(200).json({
      success: true,
      message: `Document ${reviewStatus} successfully.`,
      document: formatDocument(document)
    });
  } catch (error) {
    console.error("Review document error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while reviewing document."
    });
  }
};

// Archive a document.
const archiveDocument = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only administrators can archive documents."
      });
    }

    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID."
      });
    }

    const document = await Document.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found."
      });
    }

    if (document.isArchived) {
      return res.status(400).json({
        success: false,
        message: "Document is already archived."
      });
    }

    document.isArchived = true;
    await document.save();

    return res.status(200).json({
      success: true,
      message: "Document archived successfully.",
      document: formatDocument(document)
    });
  } catch (error) {
    console.error("Archive document error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while archiving document."
    });
  }
};

// Restore an archived document.
const restoreDocument = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only administrators can restore documents."
      });
    }

    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID."
      });
    }

    const document = await Document.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found."
      });
    }

    if (!document.isArchived) {
      return res.status(400).json({
        success: false,
        message: "Document is not archived."
      });
    }

    document.isArchived = false;
    await document.save();

    return res.status(200).json({
      success: true,
      message: "Document restored successfully.",
      document: formatDocument(document)
    });
  } catch (error) {
    console.error("Restore document error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while restoring document."
    });
  }
};

module.exports = {
  createDocument,
  getAllDocuments,
  getDocumentById,
  updateDocument,
  reviewDocument,
  archiveDocument,
  restoreDocument
};
