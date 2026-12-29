
import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Download, Files, UploadCloud } from "lucide-react";

import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";

import DocumentSummary from "../components/documents/DocumentSummary";
import DocumentFilters from "../components/documents/DocumentFilters";
import DocumentTable from "../components/documents/DocumentTable";
import DocumentUpload from "../components/documents/DocumentUpload";

import "./Documents.css";

const demoDocuments = [
  {
    id: "DOC-001",
    name: "Business Registration",
    type: "PDF Document",
    vendor: "Apex Technologies",
    uploaded: "10 Dec 2026",
    expiry: "04 Jan 2027",
    status: "Expired"
  },
  {
    id: "DOC-002",
    name: "Insurance Certificate",
    type: "PDF Document",
    vendor: "Northstar Logistics",
    uploaded: "12 Dec 2026",
    expiry: "08 Jan 2027",
    status: "Expiring Soon"
  },
  {
    id: "DOC-003",
    name: "Tax Compliance Certificate",
    type: "PDF Document",
    vendor: "Vertex Solutions",
    uploaded: "15 Dec 2026",
    expiry: "15 Jan 2027",
    status: "Verified"
  },
  {
    id: "DOC-004",
    name: "Security Compliance",
    type: "PDF Document",
    vendor: "BluePeak Systems",
    uploaded: "17 Dec 2026",
    expiry: "22 Jan 2027",
    status: "Verified"
  },
  {
    id: "DOC-005",
    name: "Quality Certification",
    type: "PDF Document",
    vendor: "Crestline Industries",
    uploaded: "19 Dec 2026",
    expiry: "02 Feb 2027",
    status: "Pending"
  },
  {
    id: "DOC-006",
    name: "Environmental Compliance",
    type: "PDF Document",
    vendor: "Summit Enterprises",
    uploaded: "21 Dec 2026",
    expiry: "15 Feb 2027",
    status: "Verified"
  },
  {
    id: "DOC-007",
    name: "Operating License",
    type: "PDF Document",
    vendor: "Apex Technologies",
    uploaded: "22 Dec 2026",
    expiry: "01 Dec 2026",
    status: "Expired"
  }
];

const Documents = () => {
  const [documents, setDocuments] = useState(demoDocuments);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  const isModalOpen = Boolean(selectedDocument || uploadOpen);

  const filteredDocuments = useMemo(() => {
    return documents.filter((document) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        document.name.toLowerCase().includes(searchValue) ||
        document.vendor.toLowerCase().includes(searchValue);

      const matchesStatus =
        status === "All" || document.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [documents, search, status]);

  useEffect(() => {
    if (!isModalOpen) return;

    previousFocusRef.current = window.document.activeElement;

    const previousOverflow = window.document.body.style.overflow;
    window.document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedDocument(null);
        setUploadOpen(false);
      }

      if (event.key === "Tab" && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        const firstElement = focusableElements[0];
        const lastElement =
          focusableElements[focusableElements.length - 1];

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
  }, [isModalOpen]);

  const handleUpload = (file) => {
    const newDocument = {
      id: `DOC-${String(documents.length + 1).padStart(3, "0")}`,
      name: file.name.replace(/\.[^/.]+$/, ""),
      type: file.name.split(".").pop().toUpperCase() + " Document",
      vendor: "Not assigned",
      uploaded: new Intl.DateTimeFormat("en-IN").format(new Date()),
      expiry: "Not set",
      status: "Pending"
    };

    setDocuments((previous) => [newDocument, ...previous]);
    setUploadOpen(false);

    setUploadMessage(
      "File selected locally. Server and S3 upload are not connected yet."
    );
  };

  const handleExport = () => {
    const headers = [
      "Document ID",
      "Document",
      "Vendor",
      "Uploaded",
      "Expiry",
      "Status"
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = filteredDocuments.map((document) => [
      document.id,
      document.name,
      document.vendor,
      document.uploaded,
      document.expiry,
      document.status
    ]);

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

    link.href = url;
    link.download = "proofflow-documents.csv";

    window.document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="pf-documents">
      <PageHeader
        eyebrow="DOCUMENT MANAGEMENT"
        title="Every document, accounted for."
        description="Track vendor certificates, monitor expiry dates and keep compliance records organised."
        actions={
          <div className="pf-documents__header-actions">
            <Button
              variant="secondary"
              size="medium"
              onClick={handleExport}
            >
              <Download size={16} />
              Export
            </Button>

            <Button
              size="medium"
              onClick={() => {
                setUploadMessage("");
                setUploadOpen(true);
              }}
            >
              <Plus size={16} />
              Upload document
            </Button>
          </div>
        }
      />

      <div className="pf-documents__demo-notice">
        <span />
        DEMONSTRATION DATA · PRIVATE S3 INTEGRATION PENDING
      </div>

      {uploadMessage && (
        <div className="pf-documents__upload-notice" role="status">
          <UploadCloud size={16} />
          {uploadMessage}
        </div>
      )}

      <DocumentSummary documents={documents} />

      <Card className="pf-documents__directory" padding="large">
        <div className="pf-documents__directory-heading">
          <div>
            <p className="pf-documents__section-label">
              DOCUMENT LIBRARY
            </p>
            <h2>
              All documents <span>{filteredDocuments.length}</span>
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

        <div className="pf-documents__table">
          <DocumentTable
            documents={filteredDocuments}
            onView={setSelectedDocument}
          />
        </div>
      </Card>

      {selectedDocument && (
        <div
          className="pf-documents__modal-overlay"
          onClick={() => setSelectedDocument(null)}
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
                  Pending: "info"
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
                <dt>Uploaded</dt>
                <dd>{selectedDocument.uploaded}</dd>
              </div>
              <div>
                <dt>Expiry date</dt>
                <dd>{selectedDocument.expiry}</dd>
              </div>
            </dl>
          </section>
        </div>
      )}

      {uploadOpen && (
        <div
          className="pf-documents__modal-overlay"
          onClick={() => setUploadOpen(false)}
        >
          <section
            ref={modalRef}
            className="pf-documents__upload-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pf-document-upload-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="pf-documents__modal-close"
              onClick={() => setUploadOpen(false)}
              aria-label="Close upload dialog"
            >
              ×
            </button>

            <p className="pf-documents__section-label">
              DOCUMENT INTAKE
            </p>

            <h2 id="pf-document-upload-title">
              Add a document.
            </h2>

            <p className="pf-documents__upload-description">
              Select a compliance file to add to the demonstration library.
            </p>

            <DocumentUpload
              onUpload={handleUpload}
              onClose={() => setUploadOpen(false)}
            />
          </section>
        </div>
      )}
    </div>
  );
};

export default Documents;
