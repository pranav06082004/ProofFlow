const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const validateDocument = require("../validators/documentValidator");
const validateDocumentUpdate = require("../validators/updateDocumentValidator");

const {
  createDocument,
  getAllDocuments,
  getDocumentById,
  updateDocument,
  reviewDocument,
  archiveDocument,
  restoreDocument
} = require("../controllers/documentController");

// All document routes require authentication.
router.use(authMiddleware);

// Create a document.
router.post("/", validateDocument, createDocument);

// Retrieve documents.
router.get("/", getAllDocuments);
router.get("/:id", getDocumentById);

// Update document metadata.
router.put("/:id", validateDocumentUpdate, updateDocument);

// Review document.
router.patch("/:id/review", reviewDocument);

// Archive and restore.
router.patch("/:id/archive", archiveDocument);
router.patch("/:id/restore", restoreDocument);

module.exports = router;