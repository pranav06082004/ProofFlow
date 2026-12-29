
import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Users } from "lucide-react";

import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import VendorSummary from "../components/vendors/VendorSummary";
import VendorFilters from "../components/vendors/VendorFilters";
import VendorTable from "../components/vendors/VendorTable";

import "./Vendors.css";

const demoVendors = [
  {
    id: "VND-001",
    name: "Apex Technologies",
    category: "IT Services",
    email: "contact@apextech.example",
    phone: "+91 98765 43210",
    documents: 8,
    status: "Active",
    joined: "12 Dec 2026"
  },
  {
    id: "VND-002",
    name: "Northstar Logistics",
    category: "Logistics",
    email: "hello@northstar.example",
    phone: "+91 98765 12345",
    documents: 5,
    status: "Pending",
    joined: "15 Dec 2026"
  },
  {
    id: "VND-003",
    name: "Vertex Solutions",
    category: "Consulting",
    email: "info@vertex.example",
    phone: "+91 98765 67890",
    documents: 12,
    status: "Active",
    joined: "18 Dec 2026"
  },
  {
    id: "VND-004",
    name: "BluePeak Systems",
    category: "Software",
    email: "team@bluepeak.example",
    phone: "+91 98765 24680",
    documents: 4,
    status: "Inactive",
    joined: "20 Dec 2026"
  },
  {
    id: "VND-005",
    name: "Crestline Industries",
    category: "Manufacturing",
    email: "office@crestline.example",
    phone: "+91 98765 13579",
    documents: 9,
    status: "Active",
    joined: "22 Dec 2026"
  },
  {
    id: "VND-006",
    name: "Summit Enterprises",
    category: "Construction",
    email: "admin@summit.example",
    phone: "+91 98765 97531",
    documents: 3,
    status: "Pending",
    joined: "24 Dec 2026"
  }
];

const Vendors = () => {
  const [vendors] = useState(demoVendors);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [selectedVendor, setSelectedVendor] = useState(null);

  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  const filteredVendors = useMemo(() => {
    return vendors.filter((vendor) => {
      const matchesSearch =
        vendor.name.toLowerCase().includes(search.toLowerCase()) ||
        vendor.email.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        status === "All" || vendor.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [vendors, search, status]);

  useEffect(() => {
    if (!selectedVendor) return;

    previousFocusRef.current = window.document.activeElement;
    const previousOverflow = window.document.body.style.overflow;

    window.document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedVendor(null);
      }

      if (event.key === "Tab" && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (!firstElement || !lastElement) return;

        if (event.shiftKey && window.document.activeElement === firstElement) {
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
      modalRef.current?.querySelector(".pf-vendors__modal-close")?.focus();
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      window.document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [selectedVendor]);

  const handleViewVendor = (vendor) => {
    setSelectedVendor(vendor);
  };

  const handleExport = () => {
    if (filteredVendors.length === 0) return;

    const headers = [
      "Vendor ID",
      "Name",
      "Category",
      "Email",
      "Phone",
      "Documents",
      "Status",
      "Joined"
    ];

    const escapeCSV = (value) => {
      const safeValue = String(value ?? "").replace(/"/g, '""');
      return `"${safeValue}"`;
    };

    const rows = filteredVendors.map((vendor) => [
      vendor.id,
      vendor.name,
      vendor.category,
      vendor.email,
      vendor.phone,
      vendor.documents,
      vendor.status,
      vendor.joined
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
    link.download = "proofflow-vendors.csv";

    window.document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => {
    URL.revokeObjectURL(url);
    }, 1000);
  };

  return (
    <div className="pf-vendors">
      <PageHeader
        eyebrow="VENDOR MANAGEMENT"
        title="Your vendor directory."
        description="Keep vendor relationships organised and compliance information within reach."
        actions={
          <div className="pf-vendors__header-actions">
            <Button
              variant="secondary"
              size="medium"
              onClick={handleExport}
              disabled={filteredVendors.length === 0}
            >
              <Download size={16} />
              Export
            </Button>
          </div>
        }
      />

      <div className="pf-vendors__demo-notice">
        <span />
        DEMONSTRATION DATA · BACKEND INTEGRATION PENDING
      </div>

      <VendorSummary vendors={vendors} />

      <Card className="pf-vendors__directory" padding="large">
        <div className="pf-vendors__directory-heading">
          <div>
            <p className="pf-vendors__section-label">DIRECTORY</p>
            <h2>
              All vendors <span>{filteredVendors.length}</span>
            </h2>
          </div>

          <div className="pf-vendors__directory-meta">
            <Users size={16} />
            {vendors.length} registered records
          </div>
        </div>

        <VendorFilters
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
        />

        <div className="pf-vendors__table">
          <VendorTable
            vendors={filteredVendors}
            onView={handleViewVendor}
          />
        </div>
      </Card>

      {selectedVendor && (
        <div
          className="pf-vendors__modal-overlay"
          onClick={() => setSelectedVendor(null)}
        >
          <section
            ref={modalRef}
            className="pf-vendors__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pf-vendor-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="pf-vendors__modal-close"
              onClick={() => setSelectedVendor(null)}
              aria-label="Close vendor details"
            >
              ×
            </button>

            <p className="pf-vendors__section-label">
              VENDOR DETAILS
            </p>

            <h2 id="pf-vendor-modal-title">
              {selectedVendor.name}
            </h2>

            <p>{selectedVendor.category}</p>

            <dl>
              <div>
                <dt>Vendor ID</dt>
                <dd>{selectedVendor.id}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{selectedVendor.email}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{selectedVendor.phone}</dd>
              </div>
              <div>
                <dt>Documents</dt>
                <dd>{selectedVendor.documents}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{selectedVendor.status}</dd>
              </div>
              <div>
                <dt>Joined</dt>
                <dd>{selectedVendor.joined}</dd>
              </div>
            </dl>
          </section>
        </div>
      )}
    </div>
  );
};

export default Vendors;
