
import { useEffect, useRef, useState } from "react";
import { Download, Plus, Users } from "lucide-react";

import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";

import VendorSummary from "../components/vendors/VendorSummary";
import VendorFilters from "../components/vendors/VendorFilters";
import VendorTable from "../components/vendors/VendorTable";

import vendorService from "../services/vendorService";
import { useAuth } from "../context/AuthContext";

import "./Vendors.css";

const emptyForm = {
  companyName: "",
  contactPerson: "",
  email: "",
  phone: "",
  category: "",
  address: "",
  status: "pending"
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const normalizeVendor = (vendor) => ({
  id: vendor._id,
  name: vendor.companyName,
  contactPerson: vendor.contactPerson || "",
  category: vendor.category || "",
  email: vendor.email || "",
  phone: vendor.phone || "",
  address: vendor.address || "",
  documents: null,
  status: vendor.status
    ? vendor.status.charAt(0).toUpperCase() + vendor.status.slice(1)
    : "Unknown",
  joined: formatDate(vendor.createdAt),
  rawStatus: vendor.status
});

const getErrorMessage = (error) => {
  const responseData = error.response?.data;

  if (responseData?.errors?.length > 0) {
    return (
      responseData.errors[0].msg ||
      responseData.errors[0].message ||
      "Please check the submitted information."
    );
  }

  return (
    responseData?.message ||
    error.message ||
    "Something went wrong. Please try again."
  );
};

const Vendors = () => {
  const { user } = useAuth();

  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [modalType, setModalType] = useState(null);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);
  const savingRef = useRef(false);

  const isAdmin = user?.role === "admin";

  // Keep the latest saving state available to keyboard handlers.
  useEffect(() => {
    savingRef.current = saving;
  }, [saving]);

  // Fetch vendors from the backend.
  useEffect(() => {
    let cancelled = false;

    const loadVendors = async () => {
      setLoading(true);
      setPageError("");

      try {
        const params = {
          limit: 100,
          includeInactive: status === "All" ? "true" : "false"
        };

        if (search.trim()) {
          params.search = search.trim();
        }

        if (status !== "All") {
          params.status = status.toLowerCase();
        }

        const response = await vendorService.getAllVendors(params);

        if (!cancelled) {
          setVendors((response.vendors || []).map(normalizeVendor));
        }
      } catch (error) {
        if (!cancelled) {
          if (error.response?.status === 403) {
            setPageError(
              "You do not have permission to manage vendors. An administrator account is required."
            );
          } else if (error.response?.status === 401) {
            setPageError(
              "Your session has expired. Please log in again."
            );
          } else {
            setPageError(getErrorMessage(error));
          }

          setVendors([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    const timer = window.setTimeout(loadVendors, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [search, status]);

  // Modal keyboard and focus management.
  useEffect(() => {
    if (!modalType) return;

    previousFocusRef.current = window.document.activeElement;
    const previousOverflow = window.document.body.style.overflow;

    window.document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !savingRef.current) {
        closeModal();
      }

      if (event.key === "Tab" && modalRef.current) {
        const focusableElements =
          modalRef.current.querySelectorAll(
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
        ?.querySelector(".pf-vendors__modal-close")
        ?.focus();
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      window.document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [modalType]);

  const closeModal = () => {
    if (savingRef.current) return;

    setModalType(null);
    setSelectedVendor(null);
    setActionError("");
    setFormData(emptyForm);
  };

  const openCreateModal = () => {
    setSelectedVendor(null);
    setFormData(emptyForm);
    setActionError("");
    setModalType("create");
  };

  const openViewModal = (vendor) => {
    setSelectedVendor(vendor);
    setModalType("view");
  };

  const openEditModal = (vendor) => {
    setSelectedVendor(vendor);

    setFormData({
      companyName: vendor.name,
      contactPerson: vendor.contactPerson,
      email: vendor.email,
      phone: vendor.phone,
      category: vendor.category,
      address: vendor.address,
      status: vendor.rawStatus || "pending"
    });

    setActionError("");
    setModalType("edit");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const reloadVendors = async () => {
    const params = {
      limit: 100,
      includeInactive: status === "All" ? "true" : "false"
    };

    if (search.trim()) {
      params.search = search.trim();
    }

    if (status !== "All") {
      params.status = status.toLowerCase();
    }

    const response = await vendorService.getAllVendors(params);

    setVendors((response.vendors || []).map(normalizeVendor));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setActionError("");
    setSuccessMessage("");

    const payload = {
      companyName: formData.companyName.trim(),
      contactPerson: formData.contactPerson.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      category: formData.category.trim(),
      address: formData.address.trim()
    };

    try {
      if (modalType === "create") {
        await vendorService.createVendor(payload);
        setSuccessMessage("Vendor created successfully.");
      } else if (modalType === "edit" && selectedVendor) {
        await vendorService.updateVendor(selectedVendor.id, {
          ...payload,
          status: formData.status
        });

        setSuccessMessage("Vendor updated successfully.");
      } else {
        return;
      }

      // Close the modal directly. Do not call closeModal()
      // because saving is still true at this point.
      setModalType(null);
      setSelectedVendor(null);
      setFormData(emptyForm);
      setActionError("");

      try {
        await reloadVendors();
      } catch (refreshError) {
        setPageError(
          "Vendor was saved successfully, but the directory could not refresh. Please reload the page."
        );
      }
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (vendor) => {
    const isInactive = vendor.rawStatus === "inactive";

    const confirmed = window.confirm(
      isInactive
        ? `Reactivate ${vendor.name}?`
        : `Deactivate ${vendor.name}?`
    );

    if (!confirmed) return;

    setActionLoading(vendor.id);
    setPageError("");
    setSuccessMessage("");

    try {
      if (isInactive) {
        await vendorService.reactivateVendor(vendor.id);
        setSuccessMessage("Vendor reactivated successfully.");
      } else {
        await vendorService.deactivateVendor(vendor.id);
        setSuccessMessage("Vendor deactivated successfully.");
      }

      await reloadVendors();
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setActionLoading(null);
    }
  };

  const handleExport = () => {
    if (vendors.length === 0) return;

    const headers = [
      "Vendor ID",
      "Company Name",
      "Contact Person",
      "Category",
      "Email",
      "Phone",
      "Address",
      "Status",
      "Joined"
    ];

    const escapeCSV = (value) => {
      const safeValue = String(value ?? "").replace(/"/g, '""');
      return `"${safeValue}"`;
    };

    const rows = vendors.map((vendor) => [
      vendor.id,
      vendor.name,
      vendor.contactPerson,
      vendor.category,
      vendor.email,
      vendor.phone,
      vendor.address,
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

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (!isAdmin) {
    return (
      <div className="pf-vendors">
        <PageHeader
          eyebrow="VENDOR MANAGEMENT"
          title="Your vendor directory."
          description="Vendor management is available to administrators only."
        />

        <div className="pf-vendors__message pf-vendors__message--error">
          You do not have permission to access vendor management.
        </div>
      </div>
    );
  }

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
              disabled={vendors.length === 0 || loading}
            >
              <Download size={16} />
              Export
            </Button>

            <Button
              variant="primary"
              size="medium"
              onClick={openCreateModal}
            >
              <Plus size={16} />
              Add vendor
            </Button>
          </div>
        }
      />

      <div className="pf-vendors__live-notice">
        <span />
        LIVE DATA · CONNECTED TO PROOFFLOW API
      </div>

      {successMessage && (
        <div className="pf-vendors__message pf-vendors__message--success">
          {successMessage}
        </div>
      )}

      {pageError && (
        <div className="pf-vendors__message pf-vendors__message--error">
          {pageError}
        </div>
      )}

      <VendorSummary vendors={vendors} />

      <Card className="pf-vendors__directory" padding="large">
        <div className="pf-vendors__directory-heading">
          <div>
            <p className="pf-vendors__section-label">DIRECTORY</p>
            <h2>
              All vendors <span>{vendors.length}</span>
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

        {loading ? (
          <div className="pf-vendors__state">
            Loading vendor records...
          </div>
        ) : (
          <div className="pf-vendors__table">
            <VendorTable
              vendors={vendors}
              onView={openViewModal}
              onEdit={openEditModal}
              onToggleStatus={handleToggleStatus}
              actionLoading={actionLoading}
            />
          </div>
        )}
      </Card>

      {modalType && (
        <div
          className="pf-vendors__modal-overlay"
          onClick={closeModal}
        >
          <section
            ref={modalRef}
            className={`pf-vendors__modal ${
              modalType === "create" || modalType === "edit"
                ? "pf-vendors__modal--form"
                : ""
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pf-vendor-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="pf-vendors__modal-close"
              onClick={closeModal}
              disabled={saving}
              aria-label="Close vendor dialog"
            >
              ×
            </button>

            {modalType === "view" && selectedVendor && (
              <>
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
                    <dt>Contact person</dt>
                    <dd>{selectedVendor.contactPerson || "—"}</dd>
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
                    <dt>Address</dt>
                    <dd>{selectedVendor.address || "—"}</dd>
                  </div>
                  <div>
                    <dt>Documents</dt>
                    <dd>Not available yet</dd>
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
              </>
            )}

            {(modalType === "create" || modalType === "edit") && (
              <>
                <p className="pf-vendors__section-label">
                  {modalType === "create" ? "NEW RECORD" : "UPDATE RECORD"}
                </p>

                <h2 id="pf-vendor-modal-title">
                  {modalType === "create" ? "Add a vendor." : "Edit vendor."}
                </h2>

                <p>Enter the vendor company information below.</p>

                {actionError && (
                  <div className="pf-vendors__message pf-vendors__message--error">
                    {actionError}
                  </div>
                )}

                <form
                  className="pf-vendors__form"
                  onSubmit={handleSubmit}
                >
                  <Input
                    label="Company name"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleFormChange}
                    placeholder="Enter company name"
                    required
                    maxLength={100}
                  />

                  <Input
                    label="Contact person"
                    name="contactPerson"
                    value={formData.contactPerson}
                    onChange={handleFormChange}
                    placeholder="Enter contact person's name"
                    required
                    maxLength={100}
                  />

                  <Input
                    label="Email address"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="company@example.com"
                    required
                  />

                  <Input
                    label="Phone number"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="+91 98765 43210"
                    required
                  />

                  <Input
                    label="Category"
                    name="category"
                    value={formData.category}
                    onChange={handleFormChange}
                    placeholder="e.g. IT Services"
                    required
                    maxLength={80}
                  />

                  <div className="pf-vendors__field">
                    <label htmlFor="vendor-address">Address</label>
                    <textarea
                      id="vendor-address"
                      name="address"
                      value={formData.address}
                      onChange={handleFormChange}
                      placeholder="Enter company address"
                      maxLength={300}
                      rows={3}
                    />
                  </div>

                  {modalType === "edit" && (
                    <div className="pf-vendors__field">
                      <label htmlFor="vendor-status">Status</label>
                      <select
                        id="vendor-status"
                        name="status"
                        value={formData.status}
                        onChange={handleFormChange}
                      >
                        <option value="active">Active</option>
                        <option value="pending">Pending</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  )}

                  <div className="pf-vendors__form-actions">
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={closeModal}
                      disabled={saving}
                    >
                      Cancel
                    </Button>

                    <Button
                      variant="primary"
                      type="submit"
                      loading={saving}
                    >
                      {modalType === "create" ? "Create vendor" : "Save changes"}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default Vendors;
