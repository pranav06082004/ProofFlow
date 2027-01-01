
import { useEffect, useRef, useState } from "react";
import { UploadCloud, FileText, X, CheckCircle2 } from "lucide-react";

import API from "../../services/api";
import Button from "../ui/Button";

import "./DocumentUpload.css";

const documentTypes = [
  { value: "business_license", label: "Business License" },
  { value: "tax_certificate", label: "Tax Certificate" },
  { value: "insurance", label: "Insurance Certificate" },
  { value: "nda", label: "Non-Disclosure Agreement" },
  { value: "safety_certificate", label: "Safety Certificate" },
  { value: "other", label: "Other" }
];

const DocumentUpload = ({
  isAdmin,
  onUpload,
  onClose,
  submitting = false
}) => {
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [documentType, setDocumentType] = useState("business_license");
  const [issueDate, setIssueDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [vendor, setVendor] = useState("");
  const [vendors, setVendors] = useState([]);
  const [vendorLoading, setVendorLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;

    const fetchVendors = async () => {
      setVendorLoading(true);

      try {
        const response = await API.get("/vendors", {
          params: {
            page: 1,
            limit: 100,
            status: "active"
          }
        });

        setVendors(response.data?.vendors || []);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message ||
          "Unable to load active vendors."
        );
      } finally {
        setVendorLoading(false);
      }
    };

    fetchVendors();
  }, [isAdmin]);

  const handleFile = (selectedFile) => {
    setError("");

    if (!selectedFile) return;

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    const allowedExtensions = [".pdf", ".doc", ".docx"];
    const fileName = selectedFile.name.toLowerCase();

    const extension = allowedExtensions.find((item) =>
      fileName.endsWith(item)
    );

    if (!extension) {
      setFile(null);
      setError("Please select a valid PDF, DOC or DOCX file.");
      return;
    }

    if (selectedFile.type && !allowedTypes.includes(selectedFile.type)) {
      setFile(null);
      setError("The selected file format is not supported.");
      return;
    }

    if (selectedFile.size === 0) {
      setFile(null);
      setError("The selected file is empty.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setFile(null);
      setError("File size must not exceed 10 MB.");
      return;
    }

    setFile(selectedFile);

    if (!title.trim()) {
      setTitle(selectedFile.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);

    handleFile(event.dataTransfer.files[0]);
  };

  const getMimeType = (selectedFile) => {
    if (selectedFile.type) return selectedFile.type;

    const extension = selectedFile.name.toLowerCase().split(".").pop();

    const mimeTypes = {
      pdf: "application/pdf",
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    };

    return mimeTypes[extension];
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!file) {
      setError("Please select a document.");
      return;
    }

    if (!title.trim()) {
      setError("Document title is required.");
      return;
    }

    if (title.trim().length > 150) {
      setError("Document title cannot exceed 150 characters.");
      return;
    }

    if (!issueDate || !expiryDate) {
      setError("Please provide both issue and expiry dates.");
      return;
    }

    if (expiryDate < issueDate) {
      setError("Expiry date cannot be earlier than issue date.");
      return;
    }

    if (isAdmin && !vendor) {
      setError("Please select a vendor.");
      return;
    }

    const payload = {
      title: title.trim(),
      documentType,
      originalFileName: file.name,
      mimeType: getMimeType(file),
      fileSize: file.size,
      issueDate,
      expiryDate,
      ...(isAdmin ? { vendor } : {})
    };

    onUpload?.(payload);
  };

  const formatSize = (size) => {
    return size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <form className="pf-document-upload" onSubmit={handleSubmit}>
      <div className="pf-document-upload__notice">
        <strong>Document registration</strong>
        <span>
          Your document details will be saved. Private file storage will be
          enabled in Phase 7.
        </span>
      </div>

      {isAdmin && (
        <div className="pf-document-upload__field">
          <label htmlFor="document-vendor">Vendor company *</label>

          <select
            id="document-vendor"
            value={vendor}
            onChange={(event) => setVendor(event.target.value)}
            disabled={vendorLoading || submitting}
            required
          >
            <option value="">
              {vendorLoading ? "Loading vendors..." : "Select a vendor"}
            </option>

            {vendors.map((item) => (
              <option key={item._id} value={item._id}>
                {item.companyName}
              </option>
            ))}
          </select>

          {!vendorLoading && vendors.length === 0 && (
            <small>No active vendors available.</small>
          )}
        </div>
      )}

      <div className="pf-document-upload__field">
        <label htmlFor="document-title">Document title *</label>
        <input
          id="document-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Business Registration Certificate"
          maxLength={150}
          required
          disabled={submitting}
        />
      </div>

      <div className="pf-document-upload__field">
        <label htmlFor="document-type">Document type *</label>
        <select
          id="document-type"
          value={documentType}
          onChange={(event) => setDocumentType(event.target.value)}
          disabled={submitting}
          required
        >
          {documentTypes.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div className="pf-document-upload__date-grid">
        <div className="pf-document-upload__field">
          <label htmlFor="document-issue-date">Issue date *</label>
          <input
            id="document-issue-date"
            type="date"
            value={issueDate}
            onChange={(event) => setIssueDate(event.target.value)}
            max={expiryDate || undefined}
            required
            disabled={submitting}
          />
        </div>

        <div className="pf-document-upload__field">
          <label htmlFor="document-expiry-date">Expiry date *</label>
          <input
            id="document-expiry-date"
            type="date"
            value={expiryDate}
            onChange={(event) => setExpiryDate(event.target.value)}
            min={issueDate || undefined}
            required
            disabled={submitting}
          />
        </div>
      </div>

      <div
        className={`pf-document-upload__dropzone ${
          dragging ? "is-dragging" : ""
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setDragging(false);
          }
        }}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          hidden
          disabled={submitting}
          onChange={(event) => {
            handleFile(event.target.files[0]);
            event.target.value = "";
          }}
        />

        {!file ? (
          <>
            <div className="pf-document-upload__icon">
              <UploadCloud size={25} />
            </div>

            <h3>Choose your document</h3>
            <p>Drop your file here or browse your device.</p>

            <Button
              type="button"
              variant="secondary"
              size="small"
              disabled={submitting}
              onClick={() => fileInputRef.current?.click()}
            >
              Browse files
            </Button>

            <span className="pf-document-upload__hint">
              PDF, DOC or DOCX · Maximum 10 MB
            </span>
          </>
        ) : (
          <div className="pf-document-upload__selected">
            <div className="pf-document-upload__file-icon">
              <FileText size={22} />
            </div>

            <div className="pf-document-upload__file-info">
              <strong>{file.name}</strong>
              <span>{formatSize(file.size)}</span>
            </div>

            <CheckCircle2
              className="pf-document-upload__success"
              size={19}
            />

            <button
              type="button"
              className="pf-document-upload__remove"
              disabled={submitting}
              onClick={() => {
                setFile(null);
                setError("");
              }}
              aria-label="Remove selected file"
            >
              <X size={17} />
            </button>
          </div>
        )}
      </div>

      {error && (
        <p className="pf-document-upload__error" role="alert">
          {error}
        </p>
      )}

      <div className="pf-document-upload__actions">
        {onClose && (
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </Button>
        )}

        <Button
          type="submit"
          disabled={
            submitting ||
            !file ||
            (isAdmin && (vendorLoading || vendors.length === 0))
          }
        >
          <UploadCloud size={16} />
          {submitting ? "Saving..." : "Create document record"}
        </Button>
      </div>
    </form>
  );
};

export default DocumentUpload;
