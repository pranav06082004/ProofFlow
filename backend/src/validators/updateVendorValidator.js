
const { body, validationResult } = require("express-validator");

const allowedFields = [
  "companyName",
  "contactPerson",
  "email",
  "phone",
  "category",
  "address",
  "status"
];

const updateVendorValidator = [
  // Ensure the request contains valid, editable fields
  (req, res, next) => {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Request body must be a valid object"
      });
    }

    const fields = Object.keys(req.body);

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update"
      });
    }

    const invalidFields = fields.filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid or restricted fields provided",
        fields: invalidFields
      });
    }

    next();
  },

  body("companyName")
    .optional()
    .isString()
    .withMessage("Company name must be a string")
    .trim()
    .notEmpty()
    .withMessage("Company name cannot be empty")
    .isLength({ max: 100 })
    .withMessage("Company name cannot exceed 100 characters"),

  body("contactPerson")
    .optional()
    .isString()
    .withMessage("Contact person must be a string")
    .trim()
    .notEmpty()
    .withMessage("Contact person cannot be empty")
    .isLength({ max: 100 })
    .withMessage("Contact person cannot exceed 100 characters"),

  body("email")
    .optional()
    .isString()
    .withMessage("Email must be a string")
    .trim()
    .notEmpty()
    .withMessage("Email cannot be empty")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),

  body("phone")
    .optional()
    .isString()
    .withMessage("Phone number must be a string")
    .trim()
    .notEmpty()
    .withMessage("Phone number cannot be empty")
    .matches(/^\+?[0-9\s-]{7,20}$/)
    .withMessage("Please provide a valid phone number"),

  body("category")
    .optional()
    .isString()
    .withMessage("Category must be a string")
    .trim()
    .notEmpty()
    .withMessage("Category cannot be empty")
    .isLength({ max: 80 })
    .withMessage("Category cannot exceed 80 characters"),

  body("address")
    .optional()
    .isString()
    .withMessage("Address must be a string")
    .trim()
    .isLength({ max: 300 })
    .withMessage("Address cannot exceed 300 characters"),

  body("status")
    .optional()
    .isIn(["active", "pending", "inactive"])
    .withMessage("Invalid vendor status"),

  // Return validation errors
  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array().map((error) => ({
          field: error.path,
          message: error.msg
        }))
      });
    }

    next();
  }
];

module.exports = updateVendorValidator;
