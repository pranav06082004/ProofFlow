
const { body, validationResult } = require("express-validator");

const allowedDocumentTypes = [
  "business_license",
  "tax_certificate",
  "insurance",
  "nda",
  "safety_certificate",
  "other"
];

const validateDocumentUpdate = [
  // Reject fields that must never be changed through metadata updates.
  (req, res, next) => {
    const allowedFields = [
      "title",
      "documentType",
      "issueDate",
      "expiryDate"
    ];

    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid request body is required."
      });
    }

    const suppliedFields = Object.keys(req.body);

    if (suppliedFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one field must be provided."
      });
    }

    const invalidFields = suppliedFields.filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "One or more fields cannot be updated.",
        invalidFields
      });
    }

    next();
  },

  body("title")
    .optional()
    .isString()
    .withMessage("Document title must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Document title cannot be empty.")
    .isLength({ max: 150 })
    .withMessage("Document title cannot exceed 150 characters."),

  body("documentType")
    .optional()
    .isIn(allowedDocumentTypes)
    .withMessage("Invalid document type."),

  body("issueDate")
    .optional()
    .isISO8601()
    .withMessage("A valid issue date is required.")
    .bail()
    .toDate(),

  body("expiryDate")
    .optional()
    .isISO8601()
    .withMessage("A valid expiry date is required.")
    .bail()
    .toDate(),

  // Return validation errors.
  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Document update validation failed.",
        errors: errors.array()
      });
    }

    next();
  }
];

module.exports = validateDocumentUpdate;
