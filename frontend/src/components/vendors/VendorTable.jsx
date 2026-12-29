
import { Eye, Building2 } from "lucide-react";
import Badge from "../ui/Badge";
import "./VendorTable.css";

const VendorTable = ({ vendors = [], onView }) => {
  if (vendors.length === 0) {
    return (
      <div className="pf-vendor-empty">
        <Building2 size={30} />
        <h3>No vendors found</h3>
        <p>Try changing your search or filters.</p>
      </div>
    );
  }

  const statusVariants = {
    Active: "success",
    Pending: "warning",
    Inactive: "danger"
  };

  return (
    <div className="pf-vendor-table-wrapper">
      <table className="pf-vendor-table">
        <thead>
          <tr>
            <th>VENDOR</th>
            <th>CONTACT</th>
            <th>DOCUMENTS</th>
            <th>STATUS</th>
            <th>JOINED</th>
            <th>ACTION</th>
          </tr>
        </thead>

        <tbody>
          {vendors.map((vendor) => (
            <tr key={vendor.id}>
              <td>
                <div className="pf-vendor-identity">
                  <div className="pf-vendor-avatar">
                    {vendor.name?.charAt(0)?.toUpperCase() || "V"}
                  </div>

                  <div>
                    <strong>{vendor.name || "Unnamed vendor"}</strong>
                    <span>{vendor.category || "Uncategorised"}</span>
                  </div>
                </div>
              </td>

              <td>
                <div className="pf-vendor-contact">
                  <strong>{vendor.email || "—"}</strong>
                  <span>{vendor.phone || "—"}</span>
                </div>
              </td>

              <td>
                <span className="pf-vendor-document-count">
                  {vendor.documents ?? 0} files
                </span>
              </td>

              <td>
                <Badge
                  variant={statusVariants[vendor.status] || "neutral"}
                  size="small"
                  dot
                >
                  {vendor.status || "Unknown"}
                </Badge>
              </td>

              <td className="pf-vendor-date">
                {vendor.joined || "—"}
              </td>

              <td>
                <div className="pf-vendor-actions">
                  <button
                    type="button"
                    aria-label={`View ${vendor.name || "vendor"}`}
                    title="View vendor"
                    onClick={() => onView?.(vendor)}
                  >
                    <Eye size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default VendorTable;
