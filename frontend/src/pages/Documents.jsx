
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  Files,
  UploadCloud,
  RefreshCw,
  Plus
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";

import DocumentSummary from "../components/documents/DocumentSummary";
import DocumentFilters from "../components/documents/DocumentFilters";
import DocumentTable from "../components/documents/DocumentTable";
import DocumentUpload from "../components/documents/DocumentUpload";

import "./Documents.css";

const documentTypeLabels = {
  business_license: "Business License",
  tax_certificate: "Tax Certificate",
  insurance: "Insurance Certificate",
  nda: "Non-Disclosure Agreement",
  safety_certificate: "Safety Certificate",
  other: "Other"
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
};

const normalizeDocument = (document) => {
  const reviewStatus = document.reviewStatus || "pending";
  const expiryStatus = document.expiryStatus || "valid";

  let status = "Pending";

  if (reviewStatus === "rejected") {
    status = "Rejected";
  } else if (expiryStatus === "expired") {
    status = "Expired";
  } else if (expiryStatus === "expiringSoon") {
    status = "Expiring Soon";
  } else if (reviewStatus === "approved") {
    status = "Verified";
  }

  return {
    ...document,
    id: document._id,
    name: document.title || "Untitled document",
    type: documentTypeLabels[document.documentType] || "Other",
    vendor: document.vendor?.companyName || "Unassigned",
    uploaded: formatDate(document.createdAt),
    expiry: formatDate(document.expiryDate),
    status,
    reviewStatus,
    expiryStatus
  };
};

const buildDocumentParams = ({ search, status, page = 1 }) => {
  const params = {
    page,
    limit: 100,
    includeArchived: false
  };

  if (search.trim()) {
    params.search = search.trim();
  }

  if (status === "Verified") {
    params.reviewStatus = "approved";
  } else if (status === "Pending") {
    params.reviewStatus = "pending";
  } else if (status === "Rejected") {
    params.reviewStatus = "rejected";
  } else if (status === "Expiring Soon") {
    params.expiryStatus = "expiringSoon";
  } else if (status === "Expired") {
    params.expiryStatus = "expired";
  }

  return params;
};

const escapeCSV = (value) => {
  let safeValue = String(value ?? "");

  if (/^[\s]*[=+\-@]/.test(safeValue)) {
    safeValue = `'${safeValue}`;
  }

  return `"${safeValue.replace(/"/g, '""')}"`;
};

const Documents = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const [selectedDocument, setSelectedDocument] = useState(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  const isModalOpen = Boolean(selectedDocument || isUploadOpen);

  const fetchDocuments = async ({ silent = false } = {}) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const params = buildDocumentParams({
        search,
        status
      });

      const response = await API.get("/documents", { params });

      const records = response.data?.documents || [];

      setDocuments(records.map(normalizeDocument));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to load documents. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchDocuments();
    }, search ? 350 : 0);

    return () => window.clearTimeout(timer);
  }, [search, status]);

  useEffect(() => {
    if (!isModalOpen) return;

    previousFocusRef.current = window.document.activeElement;

    const previousOverflow = window.document.body.style.overflow;
    window.document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !actionLoading && !uploading) {
        setSelectedDocument(null);
        setIsUploadOpen(false);
      }

      if (event.key === "Tab" && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (!firstElement || !lastElement) return;

        if (
          event.shiftKey &&
          window.document.activeElement === firstElement
        ) {
          event.preventDefault();
          lastElement.focus();
        } else if (
          !event.shiftKey &&
          window.document.activeElement === lastElement
        ) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    const focusTimer = window.setTimeout(() => {
      modalRef.current
        ?.querySelector(".pf-documents__modal-close")
        ?.focus();
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      window.document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [isModalOpen, actionLoading, uploading]);

  // Create a document metadata record.
  const handleUpload = async (documentData) => {
    setUploading(true);
    setNotice("");
    setError("");

    try {
      await API.post("/documents", documentData);

      setIsUploadOpen(false);

      setNotice(
        "Document record created successfully. It is awaiting admin review. The original file has not been stored yet."
      );

      await fetchDocuments({ silent: true });
    } catch (requestError) {
      setNotice(
        requestError.response?.data?.message ||
        "Unable to create document record."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleReview = async (reviewStatus) => {
    if (!selectedDocument || !isAdmin) return;

    let rejectionReason = "";

    if (reviewStatus === "rejected") {
      rejectionReason = window.prompt(
        "Enter the reason for rejecting this document:"
      );

      if (rejectionReason === null) return;

      rejectionReason = rejectionReason.trim();

      if (!rejectionReason) {
        setNotice("A rejection reason is required.");
        return;
      }

      if (rejectionReason.length > 500) {
        setNotice("The rejection reason cannot exceed 500 characters.");
        return;
      }
    }

    setActionLoading(true);
    setNotice("");

    try {
      await API.patch(`/documents/${selectedDocument.id}/review`, {
        reviewStatus,
        ...(reviewStatus === "rejected" ? { rejectionReason } : {})
      });

      setNotice(
        reviewStatus === "approved"
          ? "Document approved successfully."
          : "Document rejected successfully."
      );

      setSelectedDocument(null);
      await fetchDocuments({ silent: true });
    } catch (requestError) {
      setNotice(
        requestError.response?.data?.message ||
        "Unable to update document review status."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleArchive = async () => {
    if (!selectedDocument || !isAdmin) return;

    const confirmed = window.confirm(
      `Are you sure you want to archive "${selectedDocument.name}"?`
    );

    if (!confirmed) return;

    setActionLoading(true);
    setNotice("");

    try {
      await API.patch(`/documents/${selectedDocument.id}/archive`);

      setNotice("Document archived successfully.");
      setSelectedDocument(null);

      await fetchDocuments({ silent: true });
    } catch (requestError) {
      setNotice(
        requestError.response?.data?.message ||
        "Unable to archive this document."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleExport = async () => {
    if (exporting || documents.length === 0) return;

    setExporting(true);
    setNotice("");

    try {
      const firstResponse = await API.get("/documents", {
        params: buildDocumentParams({
          search,
          status,
          page: 1
        })
      });

      const firstRecords = firstResponse.data?.documents || [];
      const totalPages = Math.max(
        1,
        Number(firstResponse.data?.totalPages) || 1
      );

      const allRecords = [...firstRecords];

      for (let page = 2; page <= totalPages; page += 1) {
        const response = await API.get("/documents", {
          params: buildDocumentParams({
            search,
            status,
            page
          })
        });

        allRecords.push(...(response.data?.documents || []));
      }

      if (allRecords.length === 0) {
        setNotice("There are no documents available to export.");
        return;
      }

      const headers = [
        "Document ID",
        "Document",
        "Document Type",
        "Vendor",
        "Original Filename",
        "Uploaded Date",
        "Issue Date",
        "Expiry Date",
        "Review Status",
        "Expiry Status"
      ];

      const rows = allRecords.map((record) => {
        const document = normalizeDocument(record);

        return [
          document.id,
          document.name,
          document.type,
          document.vendor,
          document.originalFileName,
          document.uploaded,
          formatDate(document.issueDate),
          document.expiry,
          document.reviewStatus,
          document.expiryStatus
        ];
      });

      const csvContent = [
        headers.map(escapeCSV).join(","),
        ...rows.map((row) => row.map(escapeCSV).join(","))
      ].join("\r\n");

      const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
      );

      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");

      const date = new Date().toISOString().slice(0, 10);
      const role = isAdmin ? "admin" : "vendor";

      link.href = url;
      link.download = `proofflow-${role}-documents-${date}.csv`;

      window.document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setNotice(
        `Successfully exported ${allRecords.length} document record(s).`
      );
    } catch (requestError) {
      setNotice(
        requestError.response?.data?.message ||
        "Unable to export documents. Please try again."
      );
    } finally {
      setExporting(false);
    }
  };

  const summaryDocuments = useMemo(() => documents, [documents]);

  return (
    <div className="pf-documents">
      <PageHeader
        eyebrow="DOCUMENT MANAGEMENT"
        title="Every document, accounted for."
        description="Track vendor certificates, monitor expiry dates and keep compliance records organised."
        actions={
          <div className="pf-documents__header-actions">
            <Button
              size="medium"
              onClick={() => setIsUploadOpen(true)}
            >
              <Plus size={16} />
              Upload Document
            </Button>

            <Button
              variant="secondary"
              size="medium"
              onClick={() => fetchDocuments({ silent: true })}
              disabled={refreshing}
            >
              <RefreshCw size={16} />
              {refreshing ? "Refreshing..." : "Refresh"}
            </Button>

            <Button
              variant="secondary"
              size="medium"
              onClick={handleExport}
              disabled={documents.length === 0 || exporting}
            >
              <Download size={16} />
              {exporting ? "Exporting..." : "Export CSV"}
            </Button>
          </div>
        }
      />

      <div className="pf-documents__demo-notice">
        <span />
        LIVE DATABASE RECORDS · PRIVATE S3 FILE STORAGE COMING IN PHASE 7
      </div>

      {notice && (
        <div className="pf-documents__upload-notice" role="status">
          <UploadCloud size={16} />
          {notice}
        </div>
      )}

      <DocumentSummary documents={summaryDocuments} />

      <Card className="pf-documents__directory" padding="large">
        <div className="pf-documents__directory-heading">
          <div>
            <p className="pf-documents__section-label">
              DOCUMENT LIBRARY
            </p>
            <h2>
              All documents <span>{documents.length}</span>
            </h2>
          </div>

          <div className="pf-documents__directory-meta">
            <Files size={16} />
            {documents.length} document records
          </div>
        </div>

        <DocumentFilters
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
        />

        {error && (
          <div className="pf-documents__upload-notice" role="alert">
            {error}
            <Button
              size="small"
              variant="secondary"
              onClick={() => fetchDocuments()}
            >
              Retry
            </Button>
          </div>
        )}

        {loading ? (
          <div className="pf-document-empty" role="status">
            <Files size={30} />
            <h3>Loading documents...</h3>
            <p>Retrieving records from ProofFlow.</p>
          </div>
        ) : (
          <div className="pf-documents__table">
            <DocumentTable
              documents={documents}
              onView={setSelectedDocument}
            />
          </div>
        )}
      </Card>

      {selectedDocument && (
        <div
          className="pf-documents__modal-overlay"
          onClick={() => {
            if (!actionLoading) setSelectedDocument(null);
          }}
        >
          <section
            ref={modalRef}
            className="pf-documents__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pf-document-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="pf-documents__modal-close"
              onClick={() => setSelectedDocument(null)}
              aria-label="Close document details"
              disabled={actionLoading}
            >
              ×
            </button>

            <p className="pf-documents__section-label">
              DOCUMENT DETAILS
            </p>

            <h2 id="pf-document-modal-title">
              {selectedDocument.name}
            </h2>

            <p className="pf-documents__modal-type">
              {selectedDocument.type}
            </p>

            <div className="pf-documents__modal-status">
              <Badge
                variant={{
                  Verified: "success",
                  "Expiring Soon": "warning",
                  Expired: "danger",
                  Pending: "info",
                  Rejected: "danger"
                }[selectedDocument.status] || "neutral"}
                dot
              >
                {selectedDocument.status}
              </Badge>
            </div>

            <dl>
              <div>
                <dt>Document ID</dt>
                <dd>{selectedDocument.id}</dd>
              </div>
              <div>
                <dt>Vendor</dt>
                <dd>{selectedDocument.vendor}</dd>
              </div>
              <div>
                <dt>Original filename</dt>
                <dd>{selectedDocument.originalFileName}</dd>
              </div>
              <div>
                <dt>Uploaded by</dt>
                <dd>{selectedDocument.uploadedBy?.name || "—"}</dd>
              </div>
              <div>
                <dt>Uploaded</dt>
                <dd>{selectedDocument.uploaded}</dd>
              </div>
              <div>
                <dt>Issue date</dt>
                <dd>{formatDate(selectedDocument.issueDate)}</dd>
              </div>
              <div>
                <dt>Expiry date</dt>
                <dd>{selectedDocument.expiry}</dd>
              </div>
              <div>
                <dt>Review status</dt>
                <dd>{selectedDocument.reviewStatus}</dd>
              </div>
              <div>
                <dt>Expiry status</dt>
                <dd>{selectedDocument.expiryStatus}</dd>
              </div>
              {selectedDocument.rejectionReason && (
                <div>
                  <dt>Rejection reason</dt>
                  <dd>{selectedDocument.rejectionReason}</dd>
                </div>
              )}
            </dl>

            {isAdmin && (
              <div
                className="pf-documents__header-actions"
                style={{ marginTop: 22 }}
              >
                {selectedDocument.reviewStatus !== "approved" && (
                  <Button
                    size="small"
                    onClick={() => handleReview("approved")}
                    disabled={actionLoading}
                  >
                    Approve
                  </Button>
                )}

                {selectedDocument.reviewStatus !== "rejected" && (
                  <Button
                    size="small"
                    variant="secondary"
                    onClick={() => handleReview("rejected")}
                    disabled={actionLoading}
                  >
                    Reject
                  </Button>
                )}

                <Button
                  size="small"
                  variant="secondary"
                  onClick={handleArchive}
                  disabled={actionLoading}
                >
                  Archive
                </Button>
              </div>
            )}

            {actionLoading && (
              <p role="status" className="pf-documents__modal-type">
                Updating document...
              </p>
            )}
          </section>
        </div>
      )}

      {isUploadOpen && (
        <div
          className="pf-documents__modal-overlay"
          onClick={() => {
            if (!uploading) setIsUploadOpen(false);
          }}
        >
          <section
            ref={modalRef}
            className="pf-documents__modal pf-documents__upload-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pf-upload-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="pf-documents__modal-close"
              onClick={() => setIsUploadOpen(false)}
              disabled={uploading}
              aria-label="Close upload form"
            >
              ×
            </button>

            <p className="pf-documents__section-label">
              DOCUMENT SUBMISSION
            </p>

            <h2 id="pf-upload-modal-title">
              Add a document
            </h2>

            <p className="pf-documents__modal-type">
              Enter document details and select the original file.
            </p>

            <DocumentUpload
              isAdmin={isAdmin}
              onUpload={handleUpload}
              onClose={() => setIsUploadOpen(false)}
              submitting={uploading}
            />
          </section>
        </div>
      )}
    </div>
  );
};

export default Documents;
