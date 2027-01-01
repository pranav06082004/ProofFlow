const { body, validationResult } = require("express-validator");
const mongoose = require("mongoose");

const allowedDocumentTypes = [
  "business_license",
  "tax_certificate",
  "insurance",
  "nda",
  "safety_certificate",
  "other"
];

const allowedMimeTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
];

const validateDocument = [
  body("vendor")
    .if((value, { req }) => req.user.role === "admin")
    .notEmpty()
    .withMessage("Vendor ID is required")
    .bail()
    .isString()
    .withMessage("Vendor ID must be a string")
    .bail()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid vendor ID"),

  body("title")
    .isString()
    .withMessage("Document title must be text")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Document title is required")
    .isLength({ max: 150 })
    .withMessage("Document title cannot exceed 150 characters"),

  body("documentType")
    .isIn(allowedDocumentTypes)
    .withMessage("Invalid document type"),

  body("originalFileName")
    .isString()
    .withMessage("Filename must be text")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Original filename is required")
    .isLength({ max: 255 })
    .withMessage("Filename cannot exceed 255 characters"),

  body("mimeType")
    .isIn(allowedMimeTypes)
    .withMessage("Unsupported document format"),

  body("fileSize")
    .isInt({ min: 1, max: 10 * 1024 * 1024 })
    .withMessage("File size must be between 1 byte and 10 MB")
    .toInt(),

  body("issueDate")
    .isISO8601()
    .withMessage("A valid issue date is required")
    .bail()
    .toDate(),

  body("expiryDate")
    .isISO8601()
    .withMessage("A valid expiry date is required")
    .bail()
    .toDate(),

  body("expiryDate").custom((value, { req }) => {
    if (
      req.body.issueDate &&
      new Date(value) < new Date(req.body.issueDate)
    ) {
      throw new Error(
        "Expiry date must be later than or equal to issue date"
      );
    }

    return true;
  }),

  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Document validation failed",
        errors: errors.array()
      });
    }

    next();
  }
];

module.exports = validateDocument;