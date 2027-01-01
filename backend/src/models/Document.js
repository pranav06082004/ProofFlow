
const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    documentType: {
      type: String,
      required: true,
      enum: [
        "business_license",
        "tax_certificate",
        "insurance",
        "nda",
        "safety_certificate",
        "other"
      ]
    },

    originalFileName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255
    },

    mimeType: {
      type: String,
      required: true,
      enum: [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ]
    },

    fileSize: {
      type: Number,
      required: true,
      min: 1,
      max: 10 * 1024 * 1024
    },

    // Will contain the private S3 object key in Phase 7.
    storageKey: {
      type: String,
      default: null
    },

    issueDate: {
      type: Date,
      required: true
    },

    expiryDate: {
      type: Date,
      required: true
    },

    reviewStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    reviewedAt: {
      type: Date,
      default: null
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },

    isArchived: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Issue date cannot be later than expiry date.
documentSchema.pre("validate", function () {
  if (
    this.issueDate &&
    this.expiryDate &&
    this.issueDate > this.expiryDate
  ) {
    this.invalidate(
      "expiryDate",
      "Expiry date must be later than or equal to issue date."
    );
  }
});

// Indexes for common document queries.
documentSchema.index({ vendor: 1, createdAt: -1 });
documentSchema.index({ expiryDate: 1, reviewStatus: 1 });
documentSchema.index({ uploadedBy: 1, createdAt: -1 });

const Document = mongoose.model("Document", documentSchema);

module.exports = Document;
